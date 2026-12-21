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
      setMessage(
        `Review saved: ${result.score}/100 — ${result.status === "PASSED" ? "Passed" : "Needs improvement"}.`,
      );
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="rubric-form" onSubmit={handleSubmit} noValidate>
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

      <div className="rubric-row" aria-hidden="true">
        <span className="rubric-weight">Criterion</span>
        <span className="rubric-weight">Weight</span>
        <span className="rubric-weight">Score</span>
      </div>
      {rubric.map((criterion) => (
        <div className="rubric-row" key={criterion.key}>
          <div>
            <div className="rubric-label">{criterion.label}</div>
            <div className="rubric-desc">{criterion.description}</div>
          </div>
          <div className="rubric-weight">{criterion.weight}</div>
          <input
            className="input"
            type="number"
            min={0}
            max={criterion.weight}
            step={1}
            required
            aria-label={`${criterion.label} score, maximum ${criterion.weight}`}
            value={scores[criterion.key]}
            onChange={(event) =>
              setScores((current) => ({ ...current, [criterion.key]: Number(event.target.value) }))
            }
          />
        </div>
      ))}

      <div className="rubric-total">
        <div>
          <div className="total-value">{total}/100</div>
          <div className="total-note">
            Pass mark {passMark} · Result: <strong>{outcome}</strong>
          </div>
        </div>
        <span className={`badge ${total >= passMark ? "badge-passed" : "badge-revision"}`}>
          {outcome}
        </span>
      </div>

      <div className="field">
        <label htmlFor="feedback">Feedback to the learner</label>
        <span className="hint">
          Be specific about what worked, what was missing, and what to do next. The learner will see
          this alongside the criterion scores.
        </span>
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
        <span className="char-count">{feedback.trim().length} characters · minimum 10</span>
      </div>
      <button className="btn btn-block" type="submit" disabled={busy}>
        {busy ? "Saving review…" : "Save human review"}
      </button>
      <p className="form-note mt-2 mb-0">
        The score and feedback are stored against this submission and the learner&apos;s account.
        Saving again records a new review timestamp.
      </p>
    </form>
  );
}
