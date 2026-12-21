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
        <Link href="/admin/submissions">← All submissions</Link>
      </p>
      <div className="admin-header">
        <div>
          <h2 className="mt-0" style={{ fontSize: 26 }}>
            {submission.user.displayName ?? submission.user.email}
          </h2>
          <p className="muted mb-0">
            {submission.user.email} · Revision #{submission.revisionNumber} ·{" "}
            {formatDateTime(submission.submittedAt)}
          </p>
        </div>
        <StatusBadge status={submission.status} label={submissionStatusLabels[submission.status]} />
      </div>

      <div className="detail-grid mt-2">
        <div className="stack">
          {fields.map((field) => (
            <section className="card" key={field.key}>
              <h3 className="mt-0" style={{ fontSize: 18 }}>
                {field.label}
              </h3>
              <p className="pre mb-0">{submission[field.key]}</p>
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
          <section className="card">
            <h3 className="mt-0" style={{ fontSize: 20 }}>
              Assessment
            </h3>
            <p className="small muted">
              Pass mark {submission.course.passMark}/100. The result is derived from the total score.
            </p>
            {submission.score !== null ? (
              <p className="strong">
                Current: {submission.score}/100 ·{" "}
                {submission.status === "PASSED" ? "Passed" : "Needs improvement"}
              </p>
            ) : (
              <p className="small muted">Not scored yet.</p>
            )}
            {submission.reviewedAt ? (
              <p className="tiny muted">
                Last reviewed {formatDateTime(submission.reviewedAt)} by{" "}
                {submission.reviewer?.displayName ?? submission.reviewer?.email ?? "an administrator"}.
              </p>
            ) : null}
            <ReviewForm
              submissionId={submission.id}
              passMark={submission.course.passMark}
              initialScores={initialScores as Record<"task" | "context" | "draft" | "review" | "final", number>}
              initialFeedback={submission.feedback}
            />
          </section>

          {submission.revisions.length > 0 ? (
            <section className="card">
              <h3 className="mt-0" style={{ fontSize: 18 }}>
                Later revisions
              </h3>
              <ul className="small mb-0">
                {submission.revisions.map((revision) => (
                  <li key={revision.id}>
                    <Link href={`/admin/submissions/${revision.id}`}>Revision #{revision.revisionNumber}</Link>{" "}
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
