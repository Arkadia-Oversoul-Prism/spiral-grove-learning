"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client-api";

export function PaymentReturnStatus({
  reference,
  transactionId,
  provider,
}: {
  reference: string;
  transactionId?: string;
  provider: "FLUTTERWAVE" | "PAYSTACK";
}) {
  const [message, setMessage] = useState("We are confirming your payment directly with the payment provider. This may take a moment.");
  useEffect(() => {
    if (!reference) {
      setMessage("No payment reference was returned. If you completed payment, contact support before trying again.");
      return;
    }
    let active = true;
    const params = new URLSearchParams({ reference });
    if (transactionId) params.set("transaction_id", transactionId);
    apiFetch<{ status: string }>(`/api/payments/verify?${params.toString()}`)
      .then((result) => {
        if (!active) return;
        const messages: Record<string, string> = {
          PAID: "Payment confirmed. Your 30-day course access is now active. Refresh your dashboard to begin.",
          FAILED: "The provider could not verify this payment against the order details. Access has not been granted. Contact support with your payment reference; do not pay again.",
          ABANDONED: "This checkout was abandoned. No course access was activated.",
          REFUNDED: "This transaction was reversed or refunded. Course access has not been activated.",
          PENDING: "Payment is still being confirmed. Your access will activate automatically once the provider confirms it.",
        };
        setMessage(messages[result.status] ?? "Payment is not confirmed yet. Please return to your dashboard shortly; do not pay again while this transaction is being checked.");
      })
      .catch(() => {
        if (active) setMessage("We could not confirm the payment yet. Please return to your dashboard shortly; do not pay again while this transaction is being checked.");
      });
    return () => { active = false; };
  }, [reference, transactionId, provider]);
  return <p className="lede mt-2" role="status">{message}</p>;
}
