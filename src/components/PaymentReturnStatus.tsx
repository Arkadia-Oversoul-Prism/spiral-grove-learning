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
        setMessage(result.status === "PAID"
          ? "Payment confirmed. Your 30-day course access is now active. Refresh your dashboard to begin."
          : "Payment has not been confirmed yet. Your access will activate automatically after Paystack confirms the payment.");
      })
      .catch(() => {
        if (active) setMessage("We could not confirm the payment yet. Please return to your dashboard shortly; do not pay again while this transaction is being checked.");
      });
    return () => { active = false; };
  }, [reference]);
  return <p className="lede mt-2" role="status">{message}</p>;
}
