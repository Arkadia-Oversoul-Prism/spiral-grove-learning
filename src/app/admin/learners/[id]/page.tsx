import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollmentManager } from "@/components/EnrollmentManager";
import { StatusBadge } from "@/components/Status";
import { getLearnerDetail } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth";
import { submissionStatusLabels } from "@/lib/assignment";
import { formatDate, formatDateTime } from "@/lib/format";

export const metadata = { title: "Learner record" };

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
        <Link href="/admin/learners">← Learner directory</Link>
      </p>
      <div className="admin-header">
        <div>
          <p className="section-index mb-0">Learner record</p>
          <h2 className="display-md mt-0">{user.displayName ?? "Unnamed learner"}</h2>
          <p className="muted mb-0">{user.email}</p>
        </div>
        <div className="faculty-meta">
          <span>Joined {formatDate(user.createdAt)}</span>
          <span>Last sign-in {formatDateTime(user.lastLoginAt)}</span>
        </div>
      </div>

      <div className="detail-grid mt-2">
        <div className="stack">
          <section className="card" aria-labelledby="enrolment-heading">
            <div className="admin-header">
              <div>
                <p className="section-index mb-0">Access</p>
                <h3 className="mt-0" id="enrolment-heading" style={{ fontSize: 20 }}>
                  Enrolment
                </h3>
              </div>
              <StatusBadge
                status={enrollment?.status ?? "NO_ENROLMENT"}
                label={enrollment ? undefined : "Not enrolled"}
              />
            </div>
            {enrollment ? (
              <dl className="meta-list">
                <div>
                  <dt>Course</dt>
                  <dd>{enrollment.course.title}</dd>
                </div>
                <div>
                  <dt>Started</dt>
                  <dd>{formatDateTime(enrollment.startsAt)}</dd>
                </div>
                <div>
                  <dt>Expires</dt>
                  <dd>{formatDateTime(enrollment.expiresAt)}</dd>
                </div>
                <div>
                  <dt>Source</dt>
                  <dd>{enrollment.source}</dd>
                </div>
                <div>
                  <dt>Granted by</dt>
                  <dd>{enrollment.grantedBy?.email ?? "—"}</dd>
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

          <section className="card" aria-labelledby="progress-heading">
            <div className="admin-header">
              <div>
                <p className="section-index mb-0">Learning</p>
                <h3 className="mt-0" id="progress-heading" style={{ fontSize: 20 }}>
                  Lesson progress
                </h3>
              </div>
              <p className="small muted mb-0">
                {progress.completed} of {progress.total} complete
              </p>
            </div>
            <div className="segmented-progress" aria-hidden="true">
              {lessons.map((lesson) => (
                <span className={progress.completedIds.has(lesson.id) ? "done" : undefined} key={lesson.id} />
              ))}
            </div>
            <ol className="lesson-ledger mt-2">
              {lessons.length === 0 ? (
                <li>
                  <span className="ledger-num">—</span>
                  <div>
                    <p className="ledger-title">No lessons available for this course.</p>
                  </div>
                  <span />
                </li>
              ) : (
                lessons.map((lesson) => {
                  const done = progress.completedIds.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <span className="ledger-num">{done ? "✓" : String(lesson.position).padStart(2, "0")}</span>
                      <div>
                        <p className="ledger-title">{lesson.title}</p>
                      </div>
                      <span className={`ledger-state ${done ? "done" : ""}`}>
                        {done ? "Complete" : "Not complete"}
                      </span>
                    </li>
                  );
                })
              )}
            </ol>
          </section>
        </div>

        <aside className="stack">
          <section className="card" aria-labelledby="submissions-heading">
            <p className="section-index mb-0">Assessment</p>
            <h3 className="mt-0" id="submissions-heading" style={{ fontSize: 20 }}>
              Submissions
            </h3>
            {user.submissions.length === 0 ? (
              <p className="small muted mb-0">No assignment submissions yet.</p>
            ) : (
              <div className="stack">
                {user.submissions.map((submission) => (
                  <div key={submission.id} className="panel-soft" style={{ padding: 16 }}>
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
          <section className="panel-soft">
            <p className="kicker kicker-plain">Access rule</p>
            <p className="small mb-0">
              Changing an enrolment changes what this learner can open. Every grant and suspension
              is audited against your administrator account.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
