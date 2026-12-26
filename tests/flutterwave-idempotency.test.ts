import { beforeEach, describe, expect, it, vi } from "vitest";
const { dbMock, txMock } = vi.hoisted(() => {
  const tx = {
    payment: { updateMany: vi.fn(), update: vi.fn() },
    enrollment: { upsert: vi.fn() },
    auditEvent: { create: vi.fn() },
  };
  return {
    txMock: tx,
    dbMock: { payment: { findFirst: vi.fn(), updateMany: vi.fn() }, $transaction: vi.fn() },
  };
});
vi.mock("@/lib/db", () => ({ db: dbMock }));
import { confirmFlutterwavePayment } from "@/lib/flutterwave";

const reference = "sg_flw_duplicate_test";
const payment = {
  id: "payment_1", userId: "user_1", courseId: "course_1", provider: "FLUTTERWAVE",
  providerReference: reference, amountKobo: 300000, currency: "NGN", status: "PENDING",
  user: { id: "user_1", email: "learner@example.com" }, course: { accessDays: 30 },
};
const transaction = {
  id: 123456, tx_ref: reference, status: "successful", amount: 3000,
  charged_amount: 3060, currency: "NGN", customer: { email: "learner@example.com" },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("FLW_SECRET_KEY", "test-secret");
  dbMock.payment.findFirst.mockResolvedValue(payment);
  dbMock.$transaction.mockImplementation((fn: (tx: typeof txMock) => Promise<unknown>) => fn(txMock));
  txMock.payment.update.mockResolvedValue({});
  txMock.enrollment.upsert.mockResolvedValue({ id: "enrollment_1" });
  txMock.auditEvent.create.mockResolvedValue({});
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, json: async () => ({ status: "success", data: transaction }),
  }));
});

describe("Flutterwave fulfilment idempotency", () => {
  it("only activates once when callback and webhook race", async () => {
    let claimed = false;
    txMock.payment.updateMany.mockImplementation(async () => {
      if (claimed) return { count: 0 };
      claimed = true;
      return { count: 1 };
    });
    const results = await Promise.all([
      confirmFlutterwavePayment(reference, String(transaction.id)),
      confirmFlutterwavePayment(reference, String(transaction.id)),
    ]);
    expect(results).toEqual([true, true]);
    expect(txMock.enrollment.upsert).toHaveBeenCalledTimes(1);
    expect(txMock.auditEvent.create).toHaveBeenCalledTimes(1);
  });
});
