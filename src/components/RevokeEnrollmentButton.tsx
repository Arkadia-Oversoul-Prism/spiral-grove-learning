"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/client-api";

export function RevokeEnrollmentButton({ enrollmentId }: { enrollmentId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function revoke() {
    if (!window.confirm("Suspend this learner's access? Their records are kept.")) return;
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/api/admin/enrollments", {
        body: { action: "revoke", enrollmentId, reason: "Suspended from enrolment list" },
      });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The action failed.");
      setBusy(false);
    }
  }

  return (
    <span>
      <button type="button" className="btn btn-ghost btn-small" onClick={revoke} disabled={busy}>
        {busy ? "Suspending…" : "Suspend"}
      </button>
      {error ? (
        <span className="tiny" style={{ color: "var(--danger)", display: "block" }}>
          {error}
        </span>
      ) : null}
    </span>
  );
}
