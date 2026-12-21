import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUserPage } from "@/lib/auth";
import { foundingCourse } from "@/lib/course";
import { getLearnerCourseState, summarizeProgress } from "@/lib/enrollment";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Programme overview" };

export default async function CoursePage() {
  const user = await requireUserPage("/course");
  const state = await getLearnerCourseState(user.id, foundingCourse.slug);
  if (!state) redirect("/dashboard");
  if (!state.hasAccess) redirect("/dashboard");

  const progress = summarizeProgress(state.course.lessons, state.enrollment?.progress ?? []);
  const nextLesson =
    state.course.lessons.find((lesson) => lesson.id === progress.nextLessonId) ?? state.course.lessons[0] ?? null;

  return (
    <main className="shell page">
      <header className="page-heading">
        <div>
          <p className="kicker">
            {state.course.code} · Active programme
          </p>
          <h1>{state.course.title}</h1>
          <p className="lede">{state.course.subtitle}.</p>
        </div>
        {nextLesson ? (
          <div className="btn-row">
            <Link className="btn" href={`/course/lessons/${nextLesson.slug}`}>
              {progress.completed === 0 ? "Start lesson one" : "Continue learning"}
            </Link>
          </div>
        ) : null}
      </header>

      <div className="grove-grid">
        <section className="focus-plate" aria-labelledby="progress-heading">
          <p className="kicker">Your progress</p>
          <h2 id="progress-heading">
            {progress.completed} of {progress.total} lessons complete.
          </h2>
          <div className="segmented-progress on-dark" aria-hidden="true">
            {state.course.lessons.map((lesson) => (
              <span
                className={progress.completedIds.has(lesson.id) ? "done" : undefined}
                key={lesson.id}
              />
            ))}
          </div>
          <p className="progress-caption">
            Access ends {formatDate(state.enrollment?.expiresAt)}. Your progress is saved on the
            server, so you can leave and return on any device.
          </p>
          <div className="focus-meta">
            <span>{state.course.estimatedMinutes} minutes guided reading</span>
            <span>Five lessons</span>
            <span>Pass mark {state.course.passMark}/100</span>
          </div>
        </section>

        <aside className="workbench-panel" aria-labelledby="assignment-heading">
          <p className="kicker kicker-plain">The Workbench</p>
          <h2 id="assignment-heading">One finished piece of work.</h2>
          <p className="small muted">
            The final assignment asks you to choose a real task, supply context, draft, review,
            correct, and submit it for human review against the published rubric.
          </p>
          <dl className="meta-list">
            <div>
              <dt>Assessment</dt>
              <dd>Human review</dd>
            </div>
            <div>
              <dt>Rubric</dt>
              <dd>100 points</dd>
            </div>
            <div>
              <dt>Pass mark</dt>
              <dd>{state.course.passMark}/100</dd>
            </div>
          </dl>
          <Link className="btn btn-secondary btn-small mt-2" href="/assignment">
            Open the Workbench
          </Link>
        </aside>
      </div>

      <section className="mt-3" aria-labelledby="course-lessons">
        <div className="admin-header">
          <div>
            <p className="section-index mb-0">Curriculum</p>
            <h2 id="course-lessons" className="display-md">
              The five lessons.
            </h2>
          </div>
          <p className="small muted mb-0">Read in order, or return to any completed lesson.</p>
        </div>
        <ol className="lesson-ledger">
          {state.course.lessons.map((lesson) => {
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
                    {done ? "Complete" : isNext ? "Next" : "Ready"}
                  </span>
                  <span className="tiny muted">{lesson.durationMins} min</span>
                  <Link className="btn btn-ghost btn-small" href={`/course/lessons/${lesson.slug}`}>
                    {done ? "Review" : "Open"}
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
