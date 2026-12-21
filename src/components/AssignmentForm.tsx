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
    <form onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {done ? (
        <div className="form-success" role="status">
          Your assignment has been submitted for review. You can submit a revised version later if you need to.
        </div>
      ) : null}
      {assignmentFields.map((field) => (
        <div className="field" key={field.key}>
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
            onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
          />
          <span className="hint">
            {values[field.key].trim().length} characters · minimum {field.minLength}
          </span>
        </div>
      ))}
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Submitting…" : "Submit assignment for review"}
      </button>
      <p className="form-note mt-2">
        A human reviewer scores this against the rubric. Do not include passwords, bank details, or other people&apos;s private data.
      </p>
    </form>
  );
}
