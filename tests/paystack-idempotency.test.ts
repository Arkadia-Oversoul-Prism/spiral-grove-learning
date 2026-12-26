import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockDb, mockTx } = vi.hoisted(() => {
  const tx = {
    payment: { updateMany: vi.fn(), update: vi.fn() },
    enrollment: { upsert: vi.fn() },
    auditEvent: { create: vi.fn() },
  };
  const db = {
    payment: { findUnique: vi.fn(), updateMany: vi.fn() },
    $transaction: vi.fn(),
  };
  return { mockDb: db, mockTx: tx };
});

vi.mock("@/lib/db", () => ({ db: mockDb }));

import { confirmPaystackPayment } from "@/lib/paystack";

const reference = "sg_idempotency_test_reference";
const payment = {
  id: "payment_1",
  userId: "user_1",
  courseId: "course_1",
  providerReference: reference,
  amountKobo: 300000,
  currency: "NGN",
  status: "PENDING",
  user: { id: "user_1", email: "learner@example.com" },
  course: { accessDays: 30 },
};

const verified = {
  status: "success",
  reference,
  amount: 314721,
  requested_amount: 300000,
  fees: 14721,
  currency: "NGN",
  customer: { email: "learner@example.com" },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("PAYSTACK_SECRET_KEY", "sk_test_unit_test_secret");
  mockDb.payment.findUnique.mockResolvedValue(payment);
  mockDb.$transaction.mockImplementation((callback: (tx: typeof mockTx) => Promise<unknown>) =>
    callback(mockTx),
  );
  mockTx.payment.update.mockResolvedValue({});
  mockTx.enrollment.upsert.mockResolvedValue({ id: "enrollment_1" });
  mockTx.auditEvent.create.mockResolvedValue({});
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ status: true, data: verified }),
  }));
});

describe("Paystack fulfilment idempotency", () => {
  it("creates one enrolment and one audit event under concurrent duplicate delivery", async () => {
    let paymentClaimed = false;
    mockTx.payment.updateMany.mockImplementation(async () => {
      if (paymentClaimed) return { count: 0 };
      paymentClaimed = true;
      return { count: 1 };
    });

    const results = await Promise.all([
      confirmPaystackPayment(reference),
      confirmPaystackPayment(reference),
    ]);

    expect(results).toEqual([true, true]);
    expect(mockTx.payment.updateMany).toHaveBeenCalledTimes(2);
    expect(mockTx.enrollment.upsert).toHaveBeenCalledTimes(1);
    expect(mockTx.payment.update).toHaveBeenCalledTimes(1);
    expect(mockTx.auditEvent.create).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["failed", "FAILED"],
    ["abandoned", "ABANDONED"],
    ["reversed", "REFUNDED"],
  ] as const)("does not activate access for a %s transaction", async (providerStatus, paymentStatus) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: true,
        data: { ...verified, status: providerStatus },
      }),
    }));

    const result = await confirmPaystackPayment(reference);

    expect(result).toBe(false);
    expect(mockDb.payment.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: payment.id, status: "PENDING" },
      data: { status: paymentStatus, verifiedAt: expect.any(Date) },
    }));
    expect(mockTx.enrollment.upsert).not.toHaveBeenCalled();
    expect(mockTx.auditEvent.create).not.toHaveBeenCalled();
  });

  it("quarantines a successful transaction with a mismatched requested amount", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: true,
        data: { ...verified, requested_amount: 300001 },
      }),
    }));

    const result = await confirmPaystackPayment(reference);

    expect(result).toBe(false);
    expect(mockDb.payment.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: payment.id, status: "PENDING" },
      data: { status: "FAILED", verifiedAt: expect.any(Date) },
    }));
    expect(mockTx.enrollment.upsert).not.toHaveBeenCalled();
    expect(mockTx.auditEvent.create).not.toHaveBeenCalled();
  });
});
