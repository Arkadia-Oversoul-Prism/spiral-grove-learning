export type PaystackVerifiedPayment = {
  status: string;
  reference: string;
  amount: number;
  requested_amount?: number | null;
  fees?: number | null;
  currency: string;
  customer?: { email?: string };
};

export type ExpectedPayment = {
  reference: string;
  amountKobo: number;
  currency: string;
  email: string;
};

// Paystack's requested_amount is the merchant's initialized course price.
// The customer charge must reconcile exactly to requested_amount + fees.
export function matchesPaystackPayment(verified: PaystackVerifiedPayment, expected: ExpectedPayment): boolean {
  if (verified.status !== "success") return false;
  if (verified.reference !== expected.reference) return false;
  if (!Number.isSafeInteger(verified.requested_amount) || verified.requested_amount !== expected.amountKobo) return false;
  if (!Number.isSafeInteger(verified.amount) || verified.amount < expected.amountKobo) return false;
  if (verified.fees == null) {
    if (verified.amount !== expected.amountKobo) return false;
  } else {
    if (!Number.isSafeInteger(verified.fees) || verified.fees < 0) return false;
    if (verified.amount !== expected.amountKobo + verified.fees) return false;
  }
  if (verified.currency !== expected.currency) return false;
  if (verified.customer?.email?.trim().toLowerCase() !== expected.email.trim().toLowerCase()) return false;
  return true;
}

export function terminalPaymentStatus(status: string): "FAILED" | "ABANDONED" | "REFUNDED" | null {
  switch (status) {
    case "failed": return "FAILED";
    case "abandoned": return "ABANDONED";
    case "reversed": return "REFUNDED";
    default: return null;
  }
}
