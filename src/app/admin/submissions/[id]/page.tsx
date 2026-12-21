import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/components/ReviewForm";
import { StatusBadge } from "@/components/Status";
import { getAdminSubmission } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth";
import { rubric, submissionStatusLabels } from "@/lib/assignment";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Review submission" };

const fields = [
  { key: "taskBrief", label: "Task or problem chosen" },
  { key: "contextSupplied", label: "Relevant context supplied to AI" },
  { key: "firstDraft", label: "First draft" },
  { key: "reviewNotes", label: "Review and corrections" },
  { key: "finalWork", label: "Final work" },
  { key: "reflection", label: "Reflection" },
] as const;

const scoreFields = {
  task: "scoreTask",
  context: "scoreContext",
  draft: "scoreDraft",
  review: "scoreReview",
  final: "scoreFinal",
} as const;

export default async function AdminSubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  let submission;
  try {
    submission = await getAdminSubmission(id);
  } catch {
    notFound();
  }

  const initialScores = Object.fromEntries(
    rubric.map((criterion) => [criterion.key, submission[scoreFields[criterion.key]] ?? 0]),
  );

  return (
    <div>
      <p className="tiny muted">
        <Link href="/admin/submissions">← Submission queue</Link>
      </p>
      <div className="admin-header">
        <div>
          <p className="section-index mb-0">Review · Revision #{submission.revisionNumber}</p>
          <h2 className="display-md mt-0">
            {submission.user.displayName ?? submission.user.email}
          </h2>
          <p className="muted mb-0">
            {submission.user.email} · Submitted {formatDateTime(submission.submittedAt)}
          </p>
          <p className="tiny muted mb-0">
            <Link href={`/admin/learners/${submission.user.id}`}>Open learner record</Link>
          </p>
        </div>
        <StatusBadge status={submission.status} label={submissionStatusLabels[submission.status]} />
      </div>

      <div className="review-layout mt-2">
        <div>
          {fields.map((field, index) => (
            <section className="review-section" key={field.key}>
              <p className="section-index mb-0">Stage {String(index + 1).padStart(2, "0")}</p>
              <h3>{field.label}</h3>
              <p className="pre">{submission[field.key]}</p>
            </section>
          ))}
          {submission.previousSubmission ? (
            <p className="tiny muted">
              This revision follows{" "}
              <Link href={`/admin/submissions/${submission.previousSubmission.id}`}>
                revision #{submission.previousSubmission.revisionNumber}
              </Link>
              .
            </p>
          ) : null}
        </div>

        <aside className="stack">
          <section className="assessment-panel" aria-labelledby="assessment-heading">
            <p className="kicker kicker-plain">Human assessment</p>
            <h3 className="mt-0" id="assessment-heading" style={{ fontSize: 21 }}>
              Score and feedback
            </h3>
            <p className="small muted">
              Pass mark {submission.course.passMark}/100. The result is derived from the total score.
            </p>
            {submission.score !== null ? (
              <div className="notice">
                <p className="strong mb-0">
                  Current: {submission.score}/100 ·{" "}
                  {submission.status === "PASSED" ? "Passed" : "Needs improvement"}
                </p>
                {submission.reviewedAt ? (
                  <p className="tiny muted mb-0">
                    Last reviewed {formatDateTime(submission.reviewedAt)} by{" "}
                    {submission.reviewer?.displayName ??
                      submission.reviewer?.email ??
                      "an administrator"}
                    .
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="small muted">Not scored yet.</p>
            )}
            <ReviewForm
              submissionId={submission.id}
              passMark={submission.course.passMark}
              initialScores={initialScores as Record<"task" | "context" | "draft" | "review" | "final", number>}
              initialFeedback={submission.feedback}
            />
          </section>

          {submission.revisions.length > 0 ? (
            <section className="panel-soft">
              <h3 className="mt-0" style={{ fontSize: 18 }}>
                Later revisions
              </h3>
              <ul className="small mb-0">
                {submission.revisions.map((revision) => (
                  <li key={revision.id}>
                    <Link href={`/admin/submissions/${revision.id}`}>
                      Revision #{revision.revisionNumber}
                    </Link>{" "}
                    · {formatDateTime(revision.submittedAt)} · {submissionStatusLabels[revision.status]}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
