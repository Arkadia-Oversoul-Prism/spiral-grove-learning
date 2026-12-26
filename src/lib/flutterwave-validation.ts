export type FlutterwaveVerifiedTransaction = {
  id: number;
  tx_ref: string;
  status: string;
  amount: number;
  charged_amount?: number | null;
  currency: string;
  flw_ref?: string | null;
  payment_type?: string | null;
  customer?: { email?: string | null };
};

export type ExpectedFlutterwavePayment = {
  reference: string;
  amountKobo: number;
  currency: string;
  email: string;
};

export function matchesFlutterwavePayment(
  verified: FlutterwaveVerifiedTransaction,
  expected: ExpectedFlutterwavePayment,
): boolean {
  if (verified.status !== "successful") return false;
  if (!Number.isSafeInteger(verified.id) || verified.id <= 0) return false;
  if (verified.tx_ref !== expected.reference) return false;
  if (!Number.isFinite(verified.amount) || verified.amount * 100 < expected.amountKobo) return false;
  if (verified.currency !== expected.currency) return false;
  if (verified.customer?.email?.trim().toLowerCase() !== expected.email.trim().toLowerCase()) return false;
  return true;
}

export function terminalFlutterwaveStatus(
  status: string,
): "FAILED" | "ABANDONED" | "REFUNDED" | null {
  switch (status.toLowerCase()) {
    case "failed": return "FAILED";
    case "cancelled":
    case "canceled":
    case "abandoned": return "ABANDONED";
    case "reversed":
    case "refunded": return "REFUNDED";
    default: return null;
  }
}
