"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { rubric, type RubricKey } from "@/lib/assignment";
import { apiFetch } from "@/lib/client-api";

type Scores = Record<RubricKey, number>;

export function ReviewForm({
  submissionId,
  passMark,
  initialScores,
  initialFeedback,
}: {
  submissionId: string;
  passMark: number;
  initialScores?: Partial<Scores>;
  initialFeedback?: string | null;
}) {
  const router = useRouter();
  const [scores, setScores] = useState<Scores>(() =>
    Object.fromEntries(rubric.map((criterion) => [criterion.key, initialScores?.[criterion.key] ?? 0])) as Scores,
  );
  const [feedback, setFeedback] = useState(initialFeedback ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const total = rubric.reduce((sum, criterion) => sum + (Number(scores[criterion.key]) || 0), 0);
  const outcome = total >= passMark ? "Passed" : "Needs improvement";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const result = await apiFetch<{ score: number; status: string }>(
        `/api/admin/submissions/${submissionId}/review`,
        { body: { scores, feedback } },
      );
      setMessage(`Review saved: ${result.score}/100 - ${result.status === "PASSED" ? "Passed" : "Needs improvement"}.`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the review.");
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
      <div className="table-wrap mb-0">
        <table>
          <thead>
            <tr>
              <th>Criterion</th>
              <th>Weight</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {rubric.map((criterion) => (
              <tr key={criterion.key}>
                <td>
                  <strong>{criterion.label}</strong>
                  <div className="sub">{criterion.description}</div>
                </td>
                <td>{criterion.weight}</td>
                <td>
                  <input
                    className="input"
                    style={{ width: 90 }}
                    type="number"
                    min={0}
                    max={criterion.weight}
                    step={1}
                    required
                    aria-label={`${criterion.label} score`}
                    value={scores[criterion.key]}
                    onChange={(event) =>
                      setScores((current) => ({ ...current, [criterion.key]: Number(event.target.value) }))
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small mt-2">
        Total: <strong>{total}/100</strong> · Pass mark {passMark} · Result: <strong>{outcome}</strong>
      </p>
      <div className="field">
        <label htmlFor="feedback">Feedback to the learner</label>
        <textarea
          className="textarea"
          id="feedback"
          required
          minLength={10}
          maxLength={5000}
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          placeholder="What worked, what was missing, and what to do next."
        />
      </div>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Saving review…" : "Save review"}
      </button>
    </form>
  );
}
