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

export const metadata = { title: "The Workbench" };

const stages = [
  "Choose a real task",
  "Supply context",
  "Produce a first draft",
  "Review critically",
  "Correct the work",
  "Submit for review",
  "Receive human feedback",
];

const scoreFields = {
  task: "scoreTask",
  context: "scoreContext",
  draft: "scoreDraft",
  review: "scoreReview",
  final: "scoreFinal",
} as const;

function stageFor(status: string | null | undefined): number {
  if (!status) return 1;
  if (status === "REVISION_REQUIRED") return 5;
  if (status === "PASSED") return 8;
  return 7;
}

export default async function AssignmentPage() {
  const user = await requireUserPage("/assignment");
  const state = await getLearnerCourseState(user.id, foundingCourse.slug);
  if (!state) redirect("/dashboard");
  if (!state.hasAccess) redirect("/dashboard");

  const submissions = await listLearnerSubmissions(user.id, state.course.id);
  const latest = submissions[0] ?? null;
  const passMark = state.course.passMark ?? PASS_MARK;
  const currentStage = stageFor(latest?.status);

  return (
    <main className="shell">
      <header className="workbench-header">
        <p className="kicker">The Workbench · Final practical assignment</p>
        <div className="admin-header">
          <div>
            <h1>A piece of work, not a quiz.</h1>
            <p className="lede">
              Choose a real task, supply the context, draft it, challenge it, correct it, and submit
              it. A person reviews the finished work against the rubric and writes feedback.
            </p>
          </div>
          <StatusBadge
            status={latest?.status ?? "NOT_SUBMITTED"}
            label={latest ? submissionStatusLabels[latest.status] : "Not submitted"}
          />
        </div>
        <ol className="workbench-stages" aria-label="Workbench stages">
          {stages.map((stage, index) => {
            const number = index + 1;
            const done = currentStage > number;
            const current = currentStage === number;
            return (
              <li className={`${done ? "done" : ""} ${current ? "current" : ""}`.trim()} key={stage}>
                <span className="stage-num">{String(number).padStart(2, "0")}</span>
                {stage}
              </li>
            );
          })}
        </ol>
      </header>

      <div className="workbench-layout">
        <div className="stack">
          {latest ? (
            <section className="result-panel" aria-labelledby="latest-heading">
              <div className="admin-header">
                <div>
                  <p className="kicker kicker-plain">Your latest submission</p>
                  <h2 id="latest-heading" className="mt-0">
                    Revision #{latest.revisionNumber}
                  </h2>
                  <p className="tiny muted mb-0">
                    Submitted {formatDateTime(latest.submittedAt)}
                    {latest.reviewedAt ? ` · Reviewed ${formatDateTime(latest.reviewedAt)}` : ""}
                    {latest.reviewer?.displayName ? ` by ${latest.reviewer.displayName}` : ""}
                  </p>
                </div>
                <StatusBadge status={latest.status} label={submissionStatusLabels[latest.status]} />
              </div>

              {latest.status === "SUBMITTED" ? (
                <div className="notice mt-2">
                  <p className="strong mb-0">Waiting for a human reviewer.</p>
                  <p className="small muted mb-0">
                    Your work is in the queue. The score, criterion breakdown, and written feedback
                    will appear here when the review is complete.
                  </p>
                </div>
              ) : null}

              {latest.score !== null ? (
                <>
                  <div className="result-score mt-2">
                    <span className="score-value">{latest.score}/100</span>
                    <span className="score-max">Pass mark {passMark}</span>
                  </div>
                  <p className={`result-status ${latest.status === "PASSED" ? "passed" : "revision"}`}>
                    {latest.status === "PASSED"
                      ? "Passed — this work meets the published standard."
                      : "Needs improvement — revise the work and submit again."}
                  </p>
                  <ul className="criterion-bars">
                    {rubric.map((criterion) => {
                      const score = latest[scoreFields[criterion.key]] ?? 0;
                      return (
                        <li key={criterion.key}>
                          <div className="criterion-head">
                            <span>{criterion.label}</span>
                            <span>
                              {score}/{criterion.weight}
                            </span>
                          </div>
                          <div className="criterion-bar" aria-hidden="true">
                            <span style={{ width: `${Math.round((score / criterion.weight) * 100)}%` }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  {latest.feedback ? (
                    <div className="feedback-block">
                      <h3>Reviewer feedback</h3>
                      <p className="pre mb-0">{latest.feedback}</p>
                    </div>
                  ) : null}
                </>
              ) : null}
            </section>
          ) : (
            <section className="notice" aria-labelledby="start-heading">
              <p className="kicker kicker-plain">Before you begin</p>
              <h2 id="start-heading" className="display-md">
                Bring one task you actually need to finish.
              </h2>
              <p className="mb-0">
                The Workbench is not a test of memory. It asks you to show the sequence of work:
                the task, the context, the first draft, your review, your corrections, the final
                version, and a short reflection. A person reviews it against the rubric below.
              </p>
            </section>
          )}

          <section className="card" aria-labelledby="rubric-heading">
            <div className="admin-header">
              <div>
                <p className="section-index mb-0">Assessment rubric</p>
                <h2 id="rubric-heading" className="display-md">
                  What the reviewer looks for.
                </h2>
              </div>
              <p className="small muted mb-0">100 points · pass mark {passMark}</p>
            </div>
            <div className="table-wrap mt-2">
              <table className="rubric-table">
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
          </section>

          <section className="card" id="submit" aria-labelledby="submit-heading">
            <div className="admin-header">
              <div>
                <p className="section-index mb-0">Your submission</p>
                <h2 id="submit-heading" className="display-md">
                  {latest ? "Revise and submit again." : "Submit your work."}
                </h2>
              </div>
            </div>
            <p className="small muted">
              {latest
                ? "Submitting again creates a new revision. Earlier revisions are kept for the reviewer and for your own record."
                : "Complete each stage. You can return to this page before submitting; nothing is sent until you press the submit button."}
            </p>
            <AssignmentForm courseSlug={state.course.slug} />
          </section>

          {submissions.length > 1 ? (
            <section className="card" aria-labelledby="history-heading">
              <p className="section-index mb-0">Revision history</p>
              <h2 id="history-heading" className="display-md">
                Your previous submissions.
              </h2>
              <div className="table-wrap mt-2">
                <table className="data-table">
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
                        <td className="sub">{formatDateTime(submission.submittedAt)}</td>
                        <td>
                          <StatusBadge
                            status={submission.status}
                            label={submissionStatusLabels[submission.status]}
                          />
                        </td>
                        <td>{submission.score === null ? "—" : `${submission.score}/100`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </div>

        <aside className="stack">
          <section className="assessment-panel" aria-labelledby="review-heading">
            <p className="kicker kicker-plain">How review works</p>
            <h2 id="review-heading" className="display-md">
              A person, not a machine.
            </h2>
            <ol className="workbench-mini" style={{ marginTop: 14 }}>
              <li>
                <span>01</span>
                <span>You submit the six stages of the work.</span>
              </li>
              <li>
                <span>02</span>
                <span>A reviewer scores each rubric criterion out of its weight.</span>
              </li>
              <li>
                <span>03</span>
                <span>You receive the score, the breakdown, and written feedback.</span>
              </li>
              <li>
                <span>04</span>
                <span>If the total is below {passMark}, you can revise and submit again.</span>
              </li>
            </ol>
            <p className="tiny muted mt-2 mb-0">
              No automated AI marking is used. Scores and comments are written by an authorised
              reviewer and stored against your account.
            </p>
          </section>

          <section className="panel-soft">
            <p className="kicker kicker-plain">Keep private data out</p>
            <p className="small mb-0">
              Do not include passwords, bank details, identity numbers, or other people&apos;s private
              information in your submission. Use realistic examples without exposing anyone.
            </p>
          </section>

          <p className="tiny muted">
            <Link href="/course">Back to the programme</Link>
          </p>
        </aside>
      </div>
    </main>
  );
}
