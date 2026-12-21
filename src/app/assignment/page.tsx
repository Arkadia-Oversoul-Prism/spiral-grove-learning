import Link from "next/link";
import { redirect } from "next/navigation";
import { AssignmentForm } from "@/components/AssignmentForm";
import { StatusBadge } from "@/components/Status";
import { PASS_MARK, rubric, submissionStatusLabels } from "@/lib/assignment";
import { requireUserPage } from "@/lib/auth";
import { foundingCourse } from "@/lib/course";
import { getLearnerCourseState } from "@/lib/enrollment";
import { formatDateTime } from "@/lib/format";
import { listLearnerSubmissions } from "@/lib/submissions";

export const metadata = { title: "Final assignment" };

const scoreFields = {
  task: "scoreTask",
  context: "scoreContext",
  draft: "scoreDraft",
  review: "scoreReview",
  final: "scoreFinal",
} as const;

export default async function AssignmentPage() {
  const user = await requireUserPage("/assignment");
  const state = await getLearnerCourseState(user.id, foundingCourse.slug);
  if (!state) redirect("/dashboard");
  if (!state.hasAccess) redirect("/dashboard");

  const submissions = await listLearnerSubmissions(user.id, state.course.id);
  const latest = submissions[0] ?? null;
  const passMark = state.course.passMark ?? PASS_MARK;

  return (
    <main className="narrow" style={{ padding: "22px 0 30px" }}>
      <p className="tiny muted">
        <Link href="/course">← Course overview</Link>
      </p>
      <div className="admin-header">
        <div>
          <div className="eyebrow">Final practical assignment</div>
          <h1 className="section-heading mt-0">Finish one real piece of work.</h1>
        </div>
        <StatusBadge
          status={latest?.status ?? "NOT_SUBMITTED"}
          label={latest ? submissionStatusLabels[latest.status] : "Not submitted"}
        />
      </div>

      <div className="card mt-2">
        <p>
          Submit the task you chose, the context you supplied, your first draft, your review and
          corrections, your final work, and a short reflection. A human reviewer scores it against
          the rubric below. The pass mark is <strong>{passMark}/100</strong>. If you do not pass,
          you can revise and submit again.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Criterion</th>
                <th>Weight</th>
                <th>What the reviewer looks for</th>
              </tr>
            </thead>
            <tbody>
              {rubric.map((criterion) => (
                <tr key={criterion.key}>
                  <td>
                    <strong>{criterion.label}</strong>
                  </td>
                  <td>{criterion.weight}</td>
                  <td>{criterion.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {latest ? (
        <section className="card mt-2" aria-labelledby="latest-heading">
          <div className="admin-header">
            <h2 className="mt-0" id="latest-heading" style={{ fontSize: 22 }}>
              Your latest submission
            </h2>
            <StatusBadge status={latest.status} label={submissionStatusLabels[latest.status]} />
          </div>
          <p className="small muted">
            Revision #{latest.revisionNumber} · submitted {formatDateTime(latest.submittedAt)}
            {latest.reviewedAt ? ` · reviewed ${formatDateTime(latest.reviewedAt)}` : ""}
          </p>
          {latest.status === "SUBMITTED" ? (
            <p className="form-note">Your submission is waiting for a human reviewer. You will see the score and feedback here.</p>
          ) : null}
          {latest.score !== null ? (
            <>
              <p className="strong">
                Score: {latest.score}/100 ·{" "}
                {latest.status === "PASSED" ? "Passed" : "Needs improvement"}
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Criterion</th>
                      <th>Score</th>
                      <th>Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rubric.map((criterion) => (
                      <tr key={criterion.key}>
                        <td>{criterion.label}</td>
                        <td>{latest[scoreFields[criterion.key]] ?? "—"}</td>
                        <td>{criterion.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {latest.feedback ? (
                <div className="panel-soft mt-2">
                  <strong>Reviewer feedback</strong>
                  <p className="pre mb-0 mt-1">{latest.feedback}</p>
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      ) : null}

      <section className="card mt-2" aria-labelledby="submit-heading">
        <h2 className="mt-0" id="submit-heading" style={{ fontSize: 22 }}>
          {latest ? "Submit a revised version" : "Submit your work"}
        </h2>
        <p className="small muted">
          Submitting again creates a new revision. Earlier revisions are kept for the reviewer.
        </p>
        <AssignmentForm courseSlug={state.course.slug} />
      </section>

      {submissions.length > 1 ? (
        <section className="card mt-2" aria-labelledby="history-heading">
          <h2 className="mt-0" id="history-heading" style={{ fontSize: 22 }}>
            Submission history
          </h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Revision</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>#{submission.revisionNumber}</td>
                    <td>{formatDateTime(submission.submittedAt)}</td>
                    <td>
                      <StatusBadge status={submission.status} label={submissionStatusLabels[submission.status]} />
                    </td>
                    <td>{submission.score === null ? "—" : `${submission.score}/100`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </main>
  );
}
