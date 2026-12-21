"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/client-api";

export function EnrollmentManager({
  email,
  courseSlug,
  enrollmentId,
  status,
}: {
  email: string;
  courseSlug: string;
  enrollmentId?: string | null;
  status?: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function run(body: Record<string, unknown>, successMessage: string) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch("/api/admin/enrollments", { body });
      setMessage(successMessage);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The action failed.");
    } finally {
      setBusy(false);
    }
  }

  const isActive = status === "ACTIVE";

  return (
    <div>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="form-success" role="status">
          {message}
        </div>
      ) : null}
      <div className="btn-row">
        <button
          type="button"
          className="btn btn-small"
          disabled={busy}
          onClick={() =>
            run(
              { action: "grant", email, courseSlug, notes: "Activated from learner detail page" },
              "Enrolment activated. The learner now has 30 days of access.",
            )
          }
        >
          {isActive ? "Restart 30-day access" : "Activate enrolment"}
        </button>
        {enrollmentId ? (
          <button
            type="button"
            className="btn btn-danger btn-small"
            disabled={busy}
            onClick={() => {
              if (!window.confirm("Suspend this learner's access? Their records are kept.")) return;
              void run(
                { action: "revoke", enrollmentId, reason: "Suspended from learner detail page" },
                "Enrolment suspended.",
              );
            }}
          >
            Suspend access
          </button>
        ) : null}
      </div>
      <p className="form-note mt-1">
        Manual grants are audited with your administrator account, the learner, and the expiry date.
      </p>
    </div>
  );
}

export function GrantEnrollmentForm({ courseSlug }: { courseSlug: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch("/api/admin/enrollments", {
        body: { action: "grant", email, courseSlug, notes },
      });
      setMessage(`Enrolment activated for ${email}.`);
      setEmail("");
      setNotes("");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not activate the enrolment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="form-success" role="status">
          {message}
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="grant-email">Learner email</label>
        <input
          className="input"
          id="grant-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="learner@example.com"
        />
        <span className="hint">The learner must already have an account.</span>
      </div>
      <div className="field">
        <label htmlFor="grant-notes">Reason or reference (optional)</label>
        <input
          className="input"
          id="grant-notes"
          value={notes}
          maxLength={500}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Pilot access approved by owner"
        />
      </div>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Activating…" : "Activate 30-day enrolment"}
      </button>
    </form>
  );
}
