import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { getAdminOverview } from "@/lib/admin";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Admin overview" };

export default async function AdminHomePage() {
  await requireAdminPage();
  const overview = await getAdminOverview();

  return (
    <div>
      <div className="stat-grid">
        <div className="stat">
          <div className="value">{overview.learners}</div>
          <div className="label">Learner accounts</div>
        </div>
        <div className="stat">
          <div className="value">{overview.activeEnrollments}</div>
          <div className="label">Active enrolments</div>
        </div>
        <div className="stat">
          <div className="value">{overview.awaitingReview}</div>
          <div className="label">Awaiting review</div>
        </div>
        <div className="stat">
          <div className="value">{overview.passed}</div>
          <div className="label">Passed assignments</div>
        </div>
      </div>

      <div className="grid-2 mt-2">
        <section className="card">
          <h2 className="mt-0" style={{ fontSize: 20 }}>
            Needs attention
          </h2>
          <p className="small muted">
            {overview.awaitingReview} submission{overview.awaitingReview === 1 ? "" : "s"} waiting for
            human review · {overview.needsImprovement} marked as needing improvement.
          </p>
          <div className="btn-row">
            <Link className="btn btn-small" href="/admin/submissions?status=SUBMITTED">
              Review submissions
            </Link>
            <Link className="btn btn-secondary btn-small" href="/admin/learners">
              Manage learners
            </Link>
            <Link className="btn btn-secondary btn-small" href="/admin/enrollments">
              Manage enrolments
            </Link>
          </div>
        </section>
        <section className="card">
          <h2 className="mt-0" style={{ fontSize: 20 }}>
            Recent audit events
          </h2>
          {overview.recentAudit.length === 0 ? (
            <p className="small muted mb-0">No administrative events recorded yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Actor</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentAudit.map((event) => (
                    <tr key={event.id}>
                      <td>{event.eventType}</td>
                      <td className="sub">{event.user?.email ?? event.actorType}</td>
                      <td className="sub">{formatDateTime(event.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
