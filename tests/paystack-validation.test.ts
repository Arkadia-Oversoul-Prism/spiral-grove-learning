import { describe, expect, it } from "vitest";
import { matchesPaystackPayment, terminalPaymentStatus } from "@/lib/paystack-validation";

const expected = {
  reference: "sg_test_reference",
  amountKobo: 300000,
  currency: "NGN",
  email: "whitesjessica7@gmail.com",
};

const successful = {
  status: "success",
  reference: expected.reference,
  amount: 314721,
  requested_amount: 300000,
  fees: 14721,
  currency: "NGN",
  customer: { email: "whitesjessica7@gmail.com" },
};

describe("Paystack transaction matching", () => {
  it("accepts the exact requested course price when Paystack adds disclosed fees", () => {
    expect(matchesPaystackPayment(successful, expected)).toBe(true);
  });

  it.each([
    ["wrong reference", { ...successful, reference: "other" }],
    ["wrong requested amount", { ...successful, requested_amount: 300001 }],
    ["missing requested amount", { ...successful, requested_amount: undefined }],
    ["wrong currency", { ...successful, currency: "USD" }],
    ["wrong customer", { ...successful, customer: { email: "attacker@example.com" } }],
    ["not successful", { ...successful, status: "pending" }],
    ["inconsistent fee total", { ...successful, fees: 14720 }],
    ["missing fee disclosure with inflated amount", { ...successful, fees: null }],
    ["total below requested", { ...successful, amount: 299999 }],
  ])("rejects %s", (_label, transaction) => {
    expect(matchesPaystackPayment(transaction, expected)).toBe(false);
  });

  it("accepts the exact amount when no fee is charged", () => {
    expect(matchesPaystackPayment({
      ...successful,
      amount: 300000,
      fees: null,
    }, expected)).toBe(true);
  });

  it("maps only terminal Paystack statuses", () => {
    expect(terminalPaymentStatus("failed")).toBe("FAILED");
    expect(terminalPaymentStatus("abandoned")).toBe("ABANDONED");
    expect(terminalPaymentStatus("reversed")).toBe("REFUNDED");
    expect(terminalPaymentStatus("pending")).toBeNull();
    expect(terminalPaymentStatus("processing")).toBeNull();
  });
});
