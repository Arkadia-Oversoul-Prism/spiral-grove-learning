import { describe, expect, it } from "vitest";
import { matchesFlutterwavePayment, terminalFlutterwaveStatus } from "@/lib/flutterwave-validation";

const expected = {
  reference: "sg_flw_test_reference",
  amountKobo: 300000,
  currency: "NGN",
  email: "learner@example.com",
};

const successful = {
  id: 123456789,
  tx_ref: expected.reference,
  status: "successful",
  amount: 3000,
  charged_amount: 3060,
  currency: "NGN",
  customer: { email: "LEARNER@example.com" },
};

describe("Flutterwave transaction matching", () => {
  it("accepts a successful transaction for the exact order amount", () => {
    expect(matchesFlutterwavePayment(successful, expected)).toBe(true);
  });

  it.each([
    ["wrong transaction reference", { ...successful, tx_ref: "other" }],
    ["underpayment", { ...successful, amount: 2999.99 }],
    ["wrong currency", { ...successful, currency: "USD" }],
    ["wrong customer", { ...successful, customer: { email: "other@example.com" } }],
    ["failed status", { ...successful, status: "failed" }],
    ["invalid transaction ID", { ...successful, id: 0 }],
  ])("rejects %s", (_label, transaction) => {
    expect(matchesFlutterwavePayment(transaction, expected)).toBe(false);
  });

  it("maps terminal statuses without granting access", () => {
    expect(terminalFlutterwaveStatus("failed")).toBe("FAILED");
    expect(terminalFlutterwaveStatus("cancelled")).toBe("ABANDONED");
    expect(terminalFlutterwaveStatus("reversed")).toBe("REFUNDED");
    expect(terminalFlutterwaveStatus("pending")).toBeNull();
  });
});
