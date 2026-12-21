import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { getAdminOverview } from "@/lib/admin";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Faculty overview" };

export default async function AdminHomePage() {
  await requireAdminPage();
  const overview = await getAdminOverview();

  return (
    <div>
      <div className="admin-header">
        <div>
          <p className="section-index mb-0">Today at the faculty</p>
          <h2 className="display-md">Outstanding work, at a glance.</h2>
        </div>
        <p className="small muted mb-0">
          These figures come directly from the enrolment, submission, and audit records.
        </p>
      </div>

      <div className="detail-grid mt-2">
        <section aria-labelledby="briefing-heading">
          <h3 className="sr-only" id="briefing-heading">
            Operational briefing
          </h3>
          <ul className="briefing-list">
            <li>
              <span className="briefing-value">{overview.awaitingReview}</span>
              <div>
                <p className="briefing-label">Submissions awaiting human review</p>
                <p className="briefing-note">
                  The queue is the priority. Each review needs a score against all five criteria and
                  written feedback.
                </p>
              </div>
              <Link className="btn btn-small" href="/admin/submissions?status=SUBMITTED">
                Open queue
              </Link>
            </li>
            <li>
              <span className="briefing-value">{overview.needsImprovement}</span>
              <div>
                <p className="briefing-label">Marked as needing improvement</p>
                <p className="briefing-note">
                  Learners can revise and submit again. Earlier revisions remain attached to the
                  record.
                </p>
              </div>
              <Link className="btn btn-secondary btn-small" href="/admin/submissions?status=REVISION_REQUIRED">
                Review revisions
              </Link>
            </li>
            <li>
              <span className="briefing-value">{overview.activeEnrollments}</span>
              <div>
                <p className="briefing-label">Active enrolments</p>
                <p className="briefing-note">
                  Enrolments are the source of truth for access. Expiry is enforced on the server.
                </p>
              </div>
              <Link className="btn btn-secondary btn-small" href="/admin/enrollments">
                Manage access
              </Link>
            </li>
            <li>
              <span className="briefing-value">{overview.learners}</span>
              <div>
                <p className="briefing-label">Learner accounts</p>
                <p className="briefing-note">
                  Registered learners, including those whose enrolment is not yet active.
                </p>
              </div>
              <Link className="btn btn-secondary btn-small" href="/admin/learners">
                Learner directory
              </Link>
            </li>
            <li>
              <span className="briefing-value">{overview.passed}</span>
              <div>
                <p className="briefing-label">Passed assignments</p>
                <p className="briefing-note">
                  Submissions at or above the published pass mark, scored by a person.
                </p>
              </div>
              <Link className="btn btn-secondary btn-small" href="/admin/submissions?status=PASSED">
                See passed work
              </Link>
            </li>
          </ul>
        </section>

        <aside className="stack">
          <section className="card" aria-labelledby="audit-heading">
            <div className="admin-header">
              <h3 className="mt-0" id="audit-heading" style={{ fontSize: 20 }}>
                Recent audit events
              </h3>
              <Link className="link-arrow" href="/admin/audit">
                Full audit
              </Link>
            </div>
            {overview.recentAudit.length === 0 ? (
              <p className="small muted mb-0">No administrative events recorded yet.</p>
            ) : (
              <ul className="audit-list">
                {overview.recentAudit.map((event) => (
                  <li key={event.id}>
                    <time dateTime={event.createdAt.toISOString()}>{formatDateTime(event.createdAt)}</time>
                    <div>
                      <div className="audit-event">{event.eventType}</div>
                      <div className="audit-detail">
                        {event.user?.email ?? event.actorType} · {event.entityType}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="panel-soft">
            <p className="kicker kicker-plain">Quick actions</p>
            <div className="btn-row">
              <Link className="btn btn-small" href="/admin/submissions?status=SUBMITTED">
                Review next submission
              </Link>
              <Link className="btn btn-secondary btn-small" href="/admin/enrollments">
                Grant access
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
