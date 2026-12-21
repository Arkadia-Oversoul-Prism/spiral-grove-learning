import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollmentManager } from "@/components/EnrollmentManager";
import { ProgressBar, StatusBadge } from "@/components/Status";
import { getLearnerDetail } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth";
import { submissionStatusLabels } from "@/lib/assignment";
import { formatDate, formatDateTime } from "@/lib/format";

export const metadata = { title: "Learner detail" };

export default async function AdminLearnerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  let detail;
  try {
    detail = await getLearnerDetail(id);
  } catch {
    notFound();
  }
  const { user, enrollment, lessons, progress } = detail;

  return (
    <div>
      <p className="tiny muted">
        <Link href="/admin/learners">← All learners</Link>
      </p>
      <div className="admin-header">
        <div>
          <h2 className="mt-0" style={{ fontSize: 26 }}>
            {user.displayName ?? "Unnamed learner"}
          </h2>
          <p className="muted mb-0">{user.email}</p>
        </div>
        <p className="small muted mb-0">
          Joined {formatDate(user.createdAt)} · Last sign-in {formatDateTime(user.lastLoginAt)}
        </p>
      </div>

      <div className="detail-grid mt-2">
        <div className="stack">
          <section className="card">
            <div className="admin-header">
              <h3 className="mt-0" style={{ fontSize: 20 }}>
                Enrolment
              </h3>
              <StatusBadge
                status={enrollment?.status ?? "NO_ENROLMENT"}
                label={enrollment ? undefined : "Not enrolled"}
              />
            </div>
            {enrollment ? (
              <dl className="small" style={{ margin: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0" }}>
                  <dt className="muted">Course</dt>
                  <dd style={{ margin: 0 }}>{enrollment.course.title}</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0" }}>
                  <dt className="muted">Started</dt>
                  <dd style={{ margin: 0 }}>{formatDateTime(enrollment.startsAt)}</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0" }}>
                  <dt className="muted">Expires</dt>
                  <dd style={{ margin: 0 }}>{formatDateTime(enrollment.expiresAt)}</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0" }}>
                  <dt className="muted">Source</dt>
                  <dd style={{ margin: 0 }}>{enrollment.source}</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0" }}>
                  <dt className="muted">Granted by</dt>
                  <dd style={{ margin: 0 }}>{enrollment.grantedBy?.email ?? "—"}</dd>
                </div>
              </dl>
            ) : (
              <p className="small muted">No enrolment record yet.</p>
            )}
            <hr className="divider" />
            <EnrollmentManager
              email={user.email}
              courseSlug={enrollment?.course.slug ?? "ai-for-everyday-work"}
              enrollmentId={enrollment?.id ?? null}
              status={enrollment?.status ?? null}
            />
          </section>

          <section className="card">
            <h3 className="mt-0" style={{ fontSize: 20 }}>
              Lesson progress
            </h3>
            <ProgressBar percent={progress.percent} label="Lessons completed" />
            <div className="lesson-list mt-2">
              {lessons.length === 0 ? (
                <p className="small muted mb-0">No lessons available for this course.</p>
              ) : (
                lessons.map((lesson) => (
                  <div className="lesson-row" key={lesson.id}>
                    <span className="lesson-number" aria-hidden="true">
                      {progress.completedIds.has(lesson.id) ? "✓" : lesson.position}
                    </span>
                    <div>
                      <div className="lesson-title">{lesson.title}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <section className="card">
          <h3 className="mt-0" style={{ fontSize: 20 }}>
            Submissions
          </h3>
          {user.submissions.length === 0 ? (
            <p className="small muted mb-0">No assignment submissions yet.</p>
          ) : (
            <div className="stack">
              {user.submissions.map((submission) => (
                <div key={submission.id} className="card card-tight" style={{ marginTop: 0 }}>
                  <div className="admin-header">
                    <strong>Revision #{submission.revisionNumber}</strong>
                    <StatusBadge
                      status={submission.status}
                      label={submissionStatusLabels[submission.status]}
                    />
                  </div>
                  <p className="tiny muted mt-1">
                    {formatDateTime(submission.submittedAt)} ·{" "}
                    {submission.score === null ? "Not scored" : `${submission.score}/100`}
                  </p>
                  <Link className="btn btn-ghost btn-small" href={`/admin/submissions/${submission.id}`}>
                    Open submission
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
