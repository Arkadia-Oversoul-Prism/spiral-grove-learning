import Link from "next/link";
import { GrantEnrollmentForm } from "@/components/EnrollmentManager";
import { RevokeEnrollmentButton } from "@/components/RevokeEnrollmentButton";
import { StatusBadge } from "@/components/Status";
import { listEnrollments } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth";
import { foundingCourse } from "@/lib/course";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Enrolments" };

export default async function AdminEnrollmentsPage() {
  await requireAdminPage();
  const enrollments = await listEnrollments();

  return (
    <div>
      <div className="admin-header">
        <div>
          <p className="section-index mb-0">Access control</p>
          <h2 className="display-md">Enrolment records</h2>
        </div>
        <p className="small muted mb-0">
          {enrollments.length} record{enrollments.length === 1 ? "" : "s"}.
        </p>
      </div>
      <p className="small muted">
        The enrolment is the source of truth for course access. Expired or suspended enrolments
        cannot open lessons, even if a link is known. Manual grants are audited and time-limited.
      </p>

      <div className="detail-grid">
        <section aria-labelledby="records-heading">
          <h3 className="sr-only" id="records-heading">
            Enrolment records
          </h3>
          {enrollments.length === 0 ? (
            <div className="empty-state">
              <h3>No enrolments yet.</h3>
              <p className="muted mb-0">Grant access to a registered learner using the form.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Learner</th>
                    <th>Status</th>
                    <th>Started</th>
                    <th>Expires</th>
                    <th>Granted by</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((enrollment) => (
                    <tr key={enrollment.id}>
                      <td>
                        <strong>{enrollment.user.displayName ?? enrollment.user.email}</strong>
                        <div className="sub">{enrollment.user.email}</div>
                      </td>
                      <td>
                        <StatusBadge status={enrollment.status} />
                      </td>
                      <td className="sub">{formatDate(enrollment.startsAt)}</td>
                      <td className="sub">{formatDate(enrollment.expiresAt)}</td>
                      <td className="sub">{enrollment.grantedBy?.email ?? "—"}</td>
                      <td>
                        <div className="btn-row">
                          <Link
                            className="btn btn-ghost btn-small"
                            href={`/admin/learners/${enrollment.user.id}`}
                          >
                            Learner
                          </Link>
                          {enrollment.status === "ACTIVE" ? (
                            <RevokeEnrollmentButton enrollmentId={enrollment.id} />
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="card" aria-labelledby="grant-heading">
          <p className="section-index mb-0">Manual grant</p>
          <h3 className="mt-0" id="grant-heading" style={{ fontSize: 20 }}>
            Grant access
          </h3>
          <p className="small muted">
            Manual grants activate a 30-day enrolment from now. Use this for pilot places,
            scholarships, or support cases. Every grant is audited.
          </p>
          <GrantEnrollmentForm courseSlug={foundingCourse.slug} />
          <hr className="divider" />
          <p className="tiny muted mb-0">
            Online checkout is handled by Flutterwave. Use manual grants only for complimentary
            pilot places, scholarships, or approved support cases. A manual grant does not record
            a payment and must never be used to simulate one.
          </p>
        </aside>
      </div>
    </div>
  );
}
