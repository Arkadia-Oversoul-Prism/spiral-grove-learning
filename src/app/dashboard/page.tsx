import Link from "next/link";
import { ProgressBar, StatusBadge } from "@/components/Status";
import { getLearnerDashboard } from "@/lib/admin";
import { requireUserPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { submissionStatusLabels } from "@/lib/assignment";

export const metadata = { title: "Your dashboard" };

export default async function DashboardPage() {
  const user = await requireUserPage("/dashboard");
  const dashboard = await getLearnerDashboard(user.id);

  if (!dashboard) {
    return (
      <main className="narrow" style={{ padding: "40px 0" }}>
        <div className="card">
          <h1 className="section-heading">The course is being prepared.</h1>
          <p className="muted mb-0">Please check back shortly.</p>
        </div>
      </main>
    );
  }

  const { course, enrollment, hasAccess, progress, completion, accessMessage } = dashboard;
  const nextLesson =
    course.lessons.find((lesson) => lesson.id === progress.nextLessonId) ?? course.lessons[0] ?? null;
  const latestSubmission = completion.latest;

  return (
    <main className="shell" style={{ padding: "24px 0 20px" }}>
      <div className="admin-header">
        <div>
          <div className="eyebrow">Learner dashboard</div>
          <h1 className="section-heading mt-0">Welcome, {user.displayName ?? user.email.split("@")[0]}.</h1>
          <p className="muted mb-0">Your course, progress, and assignment in one place.</p>
        </div>
        <div className="btn-row">
          {hasAccess && nextLesson ? (
            <Link className="btn" href={`/course/lessons/${nextLesson.slug}`}>
              {progress.completed === 0 ? "Start lesson 1" : "Continue learning"}
            </Link>
          ) : null}
          <Link className="btn btn-secondary" href="/course">
            Course overview
          </Link>
        </div>
      </div>

      <div className="grid-2 mt-3">
        <section className="card" aria-labelledby="enrolment-heading">
          <div className="admin-header">
            <h2 className="mt-0" id="enrolment-heading" style={{ fontSize: 22 }}>
              {course.title}
            </h2>
            <StatusBadge status={enrollment?.status ?? "NO_ENROLMENT"} label={enrollment ? undefined : "Not enrolled"} />
          </div>
          <p className="muted">{course.subtitle}</p>
          <dl className="small" style={{ margin: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
              <dt className="muted">Access</dt>
              <dd style={{ margin: 0, textAlign: "right" }}>
                {hasAccess ? "Active" : accessMessage}
              </dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
              <dt className="muted">Access expires</dt>
              <dd style={{ margin: 0, textAlign: "right" }}>{formatDate(enrollment?.expiresAt)}</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
              <dt className="muted">Lessons completed</dt>
              <dd style={{ margin: 0, textAlign: "right" }}>
                {progress.completed} of {progress.total}
              </dd>
            </div>
          </dl>
          <div className="mt-2">
            <ProgressBar percent={progress.percent} label="Course progress" />
          </div>
          {!hasAccess ? (
            <div className="form-note mt-2">
              {accessMessage} During this pilot, access is activated manually by the course
              administrator. Your account is ready.
            </div>
          ) : null}
        </section>

        <section className="card" aria-labelledby="assignment-heading">
          <div className="admin-header">
            <h2 className="mt-0" id="assignment-heading" style={{ fontSize: 22 }}>
              Final assignment
            </h2>
            <StatusBadge
              status={latestSubmission ? latestSubmission.status : "NOT_SUBMITTED"}
              label={latestSubmission ? submissionStatusLabels[latestSubmission.status] : "Not submitted"}
            />
          </div>
          <p className="muted">
            Produce one finished piece of work and submit it for human review against the rubric.
            Pass mark: {course.passMark}/100.
          </p>
          {completion.latest ? (
            <dl className="small" style={{ margin: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                <dt className="muted">Revision</dt>
                <dd style={{ margin: 0 }}>#{completion.latest.revisionNumber}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                <dt className="muted">Submitted</dt>
                <dd style={{ margin: 0 }}>{formatDate(completion.latest.submittedAt)}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                <dt className="muted">Score</dt>
                <dd style={{ margin: 0 }}>{completion.latest.score === null ? "Awaiting review" : `${completion.latest.score}/100`}</dd>
              </div>
            </dl>
          ) : (
            <p className="small muted mb-0">
              You can submit once you have an active enrolment. The assignment form is on the
              assignment page.
            </p>
          )}
          <div className="btn-row mt-2">
            <Link className="btn btn-secondary" href="/assignment">
              {completion.latest ? "Review your submission" : "Open the assignment"}
            </Link>
          </div>
        </section>
      </div>

      <section className="card mt-2" aria-labelledby="lessons-heading">
        <h2 className="mt-0" id="lessons-heading" style={{ fontSize: 22 }}>
          Your lessons
        </h2>
        <div className="lesson-list">
          {course.lessons.map((lesson) => {
            const done = progress.completedIds.has(lesson.id);
            return (
              <div className="lesson-row" key={lesson.id}>
                <span className="lesson-number" aria-hidden="true">
                  {done ? "✓" : lesson.position}
                </span>
                <div>
                  <div className="lesson-title">{lesson.title}</div>
                  <p className="lesson-summary">{lesson.summary}</p>
                </div>
                <div style={{ marginLeft: "auto" }}>
                  {hasAccess ? (
                    <Link className="btn btn-ghost btn-small" href={`/course/lessons/${lesson.slug}`}>
                      {done ? "Review" : "Open"}
                    </Link>
                  ) : (
                    <span className="tiny muted">Locked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {completion.latest?.feedback ? (
        <section className="card mt-2" aria-labelledby="feedback-heading">
          <h2 className="mt-0" id="feedback-heading" style={{ fontSize: 20 }}>
            Reviewer feedback
          </h2>
          <p className="pre mb-0">{completion.latest.feedback}</p>
        </section>
      ) : null}
    </main>
  );
}
