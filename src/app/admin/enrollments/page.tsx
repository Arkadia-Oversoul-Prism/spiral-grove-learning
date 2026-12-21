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
    <div className="detail-grid">
      <section className="card">
        <h2 className="mt-0" style={{ fontSize: 22 }}>
          Enrolment records
        </h2>
        <p className="small muted">
          The enrolment is the source of truth for course access. Expired or suspended enrolments
          cannot open lessons, even if a link is known.
        </p>
        {enrollments.length === 0 ? (
          <p className="muted mb-0">No enrolments have been created yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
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
                        <Link className="btn btn-ghost btn-small" href={`/admin/learners/${enrollment.user.id}`}>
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

      <aside className="card">
        <h2 className="mt-0" style={{ fontSize: 20 }}>
          Grant access
        </h2>
        <p className="small muted">
          Manual grants activate a 30-day enrolment from now. Use this for pilot places,
          scholarships, or support cases. Every grant is audited.
        </p>
        <GrantEnrollmentForm courseSlug={foundingCourse.slug} />
      </aside>
    </div>
  );
}
