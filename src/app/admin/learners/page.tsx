import Link from "next/link";
import { StatusBadge } from "@/components/Status";
import { listLearners } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Learners" };

export default async function AdminLearnersPage() {
  await requireAdminPage();
  const learners = await listLearners();

  return (
    <section aria-labelledby="learners-heading">
      <div className="admin-header">
        <div>
          <p className="section-index mb-0">Directory</p>
          <h2 className="display-md" id="learners-heading">
            Learners
          </h2>
        </div>
        <p className="small muted mb-0">
          {learners.length} learner account{learners.length === 1 ? "" : "s"}. Administrators are not
          listed here.
        </p>
      </div>
      <p className="small muted">
        Open a learner to see their enrolment, lesson progress, submissions, and access controls.
        Learner records are visible only to authorised administrators.
      </p>
      {learners.length === 0 ? (
        <div className="empty-state">
          <h3>No learners yet.</h3>
          <p className="muted mb-0">Registered learners will appear here.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Joined</th>
                <th>Last sign-in</th>
                <th>Enrolment</th>
                <th>Submissions</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {learners.map((learner) => {
                const enrollment = learner.enrollments[0] ?? null;
                return (
                  <tr key={learner.id}>
                    <td>
                      <strong>{learner.displayName ?? "Unnamed learner"}</strong>
                      <div className="sub">{learner.email}</div>
                    </td>
                    <td className="sub">{formatDate(learner.createdAt)}</td>
                    <td className="sub">{formatDate(learner.lastLoginAt)}</td>
                    <td>
                      <StatusBadge
                        status={enrollment?.status ?? "NO_ENROLMENT"}
                        label={enrollment ? undefined : "Not enrolled"}
                      />
                      {enrollment?.expiresAt ? (
                        <div className="sub">ends {formatDate(enrollment.expiresAt)}</div>
                      ) : null}
                    </td>
                    <td className="sub">{learner._count.submissions}</td>
                    <td>
                      <Link className="btn btn-ghost btn-small" href={`/admin/learners/${learner.id}`}>
                        View record
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
