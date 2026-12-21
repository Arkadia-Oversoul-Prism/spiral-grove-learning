import Link from "next/link";
import { StatusBadge } from "@/components/Status";
import { getLearnerDashboard } from "@/lib/admin";
import { requireUserPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { submissionStatusLabels } from "@/lib/assignment";

export const metadata = { title: "The Grove" };

const stages = [
  "Choose a real task",
  "Supply context",
  "Produce a first draft",
  "Review critically",
  "Correct the work",
  "Submit for review",
  "Receive human feedback",
];

function stageFor(status: string | null | undefined): number {
  if (!status) return 1;
  if (status === "REVISION_REQUIRED") return 5;
  if (status === "PASSED") return 8;
  return 7;
}

export default async function DashboardPage() {
  const user = await requireUserPage("/dashboard");
  const dashboard = await getLearnerDashboard(user.id);

  if (!dashboard) {
    return (
      <main className="shell page">
        <div className="empty-state">
          <p className="kicker kicker-plain">The Grove</p>
          <h1 className="display-md">The programme is being prepared.</h1>
          <p className="muted">Please check back shortly.</p>
        </div>
      </main>
    );
  }

  const { course, enrollment, hasAccess, progress, completion, accessMessage } = dashboard;
  const nextLesson =
    course.lessons.find((lesson) => lesson.id === progress.nextLessonId) ?? course.lessons[0] ?? null;
  const latest = completion.latest;
  const currentStage = stageFor(latest?.status);

  return (
    <main className="shell page">
      <header className="page-heading">
        <div>
          <p className="kicker">The Grove · Learner workspace</p>
          <h1>Good to see you, {user.displayName ?? user.email.split("@")[0]}.</h1>
          <p className="lede">
            Your programme, your progress, and the work waiting for you — in one quiet place.
          </p>
        </div>
        <div className="btn-row">
          {hasAccess && nextLesson ? (
            <Link className="btn" href={`/course/lessons/${nextLesson.slug}`}>
              {progress.completed === 0 ? "Start lesson one" : "Continue learning"}
            </Link>
          ) : null}
          <Link className="btn btn-secondary" href="/course">
            Programme overview
          </Link>
        </div>
      </header>

      {!hasAccess ? (
        <div className="notice mt-3">
          <p className="strong mb-0">{accessMessage}</p>
          <p className="small muted mb-0">
            Your account is ready. During the pilot, the faculty activates each place manually. If
            you have already arranged a place and cannot open the lessons, contact the course
            administrator through the channel that shared this course with you.
          </p>
        </div>
      ) : null}

      <div className="grove-grid">
        <section className="focus-plate" aria-labelledby="current-course">
          <p className="kicker">{course.code} · Your current programme</p>
          <h2 id="current-course">{course.title}</h2>
          <p>{course.subtitle}.</p>
          <div className={`segmented-progress on-dark`} aria-hidden="true">
            {course.lessons.map((lesson) => (
              <span
                className={progress.completedIds.has(lesson.id) ? "done" : undefined}
                key={lesson.id}
              />
            ))}
          </div>
          <p className="progress-caption">
            {progress.completed} of {progress.total} lessons complete · Access ends{" "}
            {formatDate(enrollment?.expiresAt)}.
          </p>
          <div className="focus-meta">
            <span>{hasAccess ? "Enrolment active" : "Access not yet active"}</span>
            <span>{course.estimatedMinutes} minutes of guided reading</span>
            <span>Pass mark {course.passMark}/100</span>
          </div>
          {hasAccess && nextLesson ? (
            <div className="btn-row mt-3">
              <Link className="btn btn-light" href={`/course/lessons/${nextLesson.slug}`}>
                {progress.completed === 0 ? "Open lesson one" : `Next: ${nextLesson.title}`}
              </Link>
            </div>
          ) : null}
        </section>

        <aside className="workbench-panel" aria-labelledby="workbench-heading">
          <div className="admin-header">
            <h2 id="workbench-heading">The Workbench</h2>
            <StatusBadge
              status={latest ? latest.status : "NOT_SUBMITTED"}
              label={latest ? submissionStatusLabels[latest.status] : "Not started"}
            />
          </div>
          <p className="small muted">
            Your final assignment is a real piece of work, reviewed by a person. Pass mark{" "}
            {course.passMark}/100.
          </p>
          <ol className="workbench-mini">
            {stages.map((stage, index) => {
              const number = index + 1;
              const done = currentStage > number;
              const current = currentStage === number;
              return (
                <li className={`${done ? "done" : ""} ${current ? "current" : ""}`.trim()} key={stage}>
                  <span>{done ? "✓" : String(number).padStart(2, "0")}</span>
                  <span>{stage}</span>
                </li>
              );
            })}
          </ol>
          {latest ? (
            <dl className="meta-list mt-2">
              <div>
                <dt>Revision</dt>
                <dd>#{latest.revisionNumber}</dd>
              </div>
              <div>
                <dt>Submitted</dt>
                <dd>{formatDate(latest.submittedAt)}</dd>
              </div>
              <div>
                <dt>Score</dt>
                <dd>{latest.score === null ? "Awaiting review" : `${latest.score}/100`}</dd>
              </div>
            </dl>
          ) : (
            <p className="small muted mb-0">
              You can begin the assignment once your enrolment is active. The Workbench explains
              each stage before you write.
            </p>
          )}
          <Link className="btn btn-secondary btn-small mt-2" href="/assignment">
            {latest ? "Review your submission" : "Open the Workbench"}
          </Link>
        </aside>
      </div>

      <section className="mt-3" aria-labelledby="lessons-heading">
        <div className="admin-header">
          <div>
            <p className="section-index mb-0">Your lessons</p>
            <h2 id="lessons-heading" className="display-md">
              Read, practise, return.
            </h2>
          </div>
          <p className="small muted mb-0">Progress is saved on the server. You can leave and return on any device.</p>
        </div>
        <ol className="lesson-ledger">
          {course.lessons.map((lesson) => {
            const done = progress.completedIds.has(lesson.id);
            const isNext = nextLesson?.id === lesson.id;
            return (
              <li key={lesson.id}>
                <span className="ledger-num" aria-hidden="true">
                  {done ? "✓" : String(lesson.position).padStart(2, "0")}
                </span>
                <div>
                  <p className="ledger-title">{lesson.title}</p>
                  <p className="ledger-summary">{lesson.summary}</p>
                </div>
                <div className="ledger-actions">
                  <span className={`ledger-state ${done ? "done" : ""}`}>
                    {done ? "Complete" : isNext && hasAccess ? "Next" : hasAccess ? "Ready" : "Locked"}
                  </span>
                  {hasAccess ? (
                    <Link className="btn btn-ghost btn-small" href={`/course/lessons/${lesson.slug}`}>
                      {done ? "Review" : "Open"}
                    </Link>
                  ) : (
                    <span className="tiny muted">Enrolment required</span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {latest?.feedback ? (
        <section className="panel-soft mt-3" aria-labelledby="feedback-heading">
          <div className="admin-header">
            <div>
              <p className="section-index mb-0">Reviewer feedback</p>
              <h2 id="feedback-heading" className="display-md">
                {latest.status === "PASSED" ? "Your work passed." : "What to improve."}
              </h2>
            </div>
            <StatusBadge status={latest.status} label={submissionStatusLabels[latest.status]} />
          </div>
          <p className="pre mb-0">{latest.feedback}</p>
          <div className="btn-row mt-2">
            <Link className="btn btn-secondary btn-small" href="/assignment">
              See the full assessment
            </Link>
          </div>
        </section>
      ) : null}
    </main>
  );
}
