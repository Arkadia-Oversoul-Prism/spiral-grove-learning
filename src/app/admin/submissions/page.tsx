import Link from "next/link";
import { StatusBadge } from "@/components/Status";
import { listAdminSubmissions } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth";
import { submissionStatusLabels } from "@/lib/assignment";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Submission queue" };

const filters = [
  { value: "", label: "All" },
  { value: "SUBMITTED", label: "Awaiting review" },
  { value: "REVISION_REQUIRED", label: "Needs improvement" },
  { value: "PASSED", label: "Passed" },
];

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const submissions = await listAdminSubmissions(params.status);
  const awaiting = submissions.filter((submission) => submission.status === "SUBMITTED").length;

  return (
    <section aria-labelledby="submissions-heading">
      <div className="admin-header">
        <div>
          <p className="section-index mb-0">Assessment queue</p>
          <h2 className="display-md" id="submissions-heading">
            Assignment submissions
          </h2>
        </div>
        <p className="small muted mb-0">
          {submissions.length} submission{submissions.length === 1 ? "" : "s"} shown
          {awaiting > 0 ? ` · ${awaiting} awaiting review` : ""}.
        </p>
      </div>
      <p className="small muted">
        Open a submission to read the full sequence of work, score all five criteria, and write
        feedback. A human remains responsible for the result.
      </p>
      <div className="faculty-filters" aria-label="Filter submissions">
        {filters.map((filter) => {
          const href = filter.value ? `/admin/submissions?status=${filter.value}` : "/admin/submissions";
          const active = (params.status ?? "") === filter.value;
          return (
            <Link key={filter.label} href={href} aria-current={active ? "page" : undefined}>
              {filter.label}
            </Link>
          );
        })}
      </div>
      {submissions.length === 0 ? (
        <div className="empty-state">
          <h3>No submissions match this filter.</h3>
          <p className="muted mb-0">The queue is clear for now.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Revision</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Score</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id}>
                  <td>
                    <strong>{submission.user.displayName ?? submission.user.email}</strong>
                    <div className="sub">{submission.user.email}</div>
                  </td>
                  <td className="sub">#{submission.revisionNumber}</td>
                  <td className="sub">{formatDateTime(submission.submittedAt)}</td>
                  <td>
                    <StatusBadge
                      status={submission.status}
                      label={submissionStatusLabels[submission.status]}
                    />
                  </td>
                  <td className="sub">{submission.score === null ? "—" : `${submission.score}/100`}</td>
                  <td>
                    <Link className="btn btn-ghost btn-small" href={`/admin/submissions/${submission.id}`}>
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
