"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { assignmentFields } from "@/lib/assignment";
import { apiFetch } from "@/lib/client-api";

const emptyValues = Object.fromEntries(assignmentFields.map((field) => [field.key, ""]));

export function AssignmentForm({ courseSlug }: { courseSlug: string }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({ ...emptyValues });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/api/submissions", { body: { courseSlug, ...values } });
      setDone(true);
      setValues({ ...emptyValues });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit your assignment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="workbench-form" onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {done ? (
        <div className="form-success" role="status">
          Your work has been submitted for human review. The score and feedback will appear at the
          top of this page when the review is complete.
        </div>
      ) : null}
      {assignmentFields.map((field, index) => (
        <div className="workbench-field" key={field.key}>
          <span className="stage-index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="field-body">
            <label htmlFor={field.key}>{field.label}</label>
            <span className="hint">{field.help}</span>
            <textarea
              className="textarea"
              id={field.key}
              name={field.key}
              required
              minLength={field.minLength}
              maxLength={field.maxLength}
              placeholder={field.placeholder}
              value={values[field.key]}
              aria-describedby={`${field.key}-count`}
              onChange={(event) =>
                setValues((current) => ({ ...current, [field.key]: event.target.value }))
              }
            />
            <span className="char-count" id={`${field.key}-count`}>
              {values[field.key].trim().length} characters · minimum {field.minLength}
            </span>
          </div>
        </div>
      ))}
      <div className="workbench-submit">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Submitting…" : "Submit for human review"}
        </button>
        <p className="form-note mt-2 mb-0">
          A human reviewer scores this against the rubric. Do not include passwords, bank details,
          or other people&apos;s private data.
        </p>
      </div>
    </form>
  );
}
