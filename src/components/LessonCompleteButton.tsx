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
    <div className="mt-2">
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <button
        type="button"
        className={completed ? "btn btn-secondary" : "btn"}
        onClick={toggle}
        disabled={busy}
      >
        {busy ? "Saving…" : completed ? "✓ Completed - mark as not complete" : "Mark this lesson complete"}
      </button>
    </div>
  );
}
