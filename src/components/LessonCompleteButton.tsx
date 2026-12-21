"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/client-api";

export function LessonCompleteButton({
  courseSlug,
  lessonSlug,
  completed,
}: {
  courseSlug: string;
  lessonSlug: string;
  completed: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/api/progress", {
        body: { courseSlug, lessonSlug, completed: !completed },
      });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save progress.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <div className="btn-row">
        <button
          type="button"
          className={completed ? "btn btn-secondary" : "btn"}
          onClick={toggle}
          disabled={busy}
          aria-pressed={completed}
        >
          {busy ? "Saving…" : completed ? "Mark as not complete" : "Mark lesson complete"}
        </button>
        <span className="small muted">{completed ? "Saved on the server." : "Saves to your account."}</span>
      </div>
    </div>
  );
}
