"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/client-api";

export function FlutterwaveCheckout({ courseSlug }: { courseSlug: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function beginCheckout() {
    setBusy(true);
    setError("");
    try {
      const result = await apiFetch<{ authorizationUrl: string }>("/api/payments/initialize", {
        method: "POST",
        body: { courseSlug },
      });
      window.location.assign(result.authorizationUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to start checkout.");
      setBusy(false);
    }
  }

  return (
    <div className="mt-2">
      <button className="btn" type="button" onClick={beginCheckout} disabled={busy}>
        {busy ? "Preparing secure checkout…" : "Enrol for ₦3,000"}
      </button>
      {error ? <p className="small mt-1" role="alert">{error}</p> : null}
    </div>
  );
}
