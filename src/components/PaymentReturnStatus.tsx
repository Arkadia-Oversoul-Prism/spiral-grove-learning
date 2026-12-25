"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client-api";

export function PaymentReturnStatus({ reference }: { reference: string }) {
  const [message, setMessage] = useState("We are confirming the transaction with Paystack. This may take a moment.");
  useEffect(() => {
    if (!reference) {
      setMessage("No payment reference was returned. If you completed payment, contact support before trying again.");
      return;
    }
    let active = true;
    apiFetch<{ status: string }>(`/api/payments/verify?reference=${encodeURIComponent(reference)}`)
      .then((result) => {
        if (!active) return;
        const messages: Record<string, string> = {
          PAID: "Payment confirmed. Your 30-day course access is now active. Refresh your dashboard to begin.",
          FAILED: "Paystack reported a successful payment, but its details did not match this order. Access has not been granted. Contact support with your payment reference; do not pay again.",
          ABANDONED: "This checkout was abandoned. No course access was activated.",
          REFUNDED: "This transaction was reversed. Course access has not been activated.",
          PENDING: "Payment is still being confirmed. Your access will activate automatically once Paystack confirms it.",
        };
        setMessage(messages[result.status] ?? "Payment is not confirmed yet. Please return to your dashboard shortly; do not pay again while this transaction is being checked.");
      })
      .catch(() => {
        if (active) setMessage("We could not confirm the payment yet. Please return to your dashboard shortly; do not pay again while this transaction is being checked.");
      });
    return () => { active = false; };
  }, [reference]);
  return <p className="lede mt-2" role="status">{message}</p>;
}
