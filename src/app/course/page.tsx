import Link from "next/link";
import { redirect } from "next/navigation";
import { ProgressBar } from "@/components/Status";
import { requireUserPage } from "@/lib/auth";
import { foundingCourse } from "@/lib/course";
import { getLearnerCourseState, summarizeProgress } from "@/lib/enrollment";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Course overview" };

export default async function CoursePage() {
  const user = await requireUserPage("/course");
  const state = await getLearnerCourseState(user.id, foundingCourse.slug);
  if (!state) redirect("/dashboard");
  if (!state.hasAccess) redirect("/dashboard");

  const progress = summarizeProgress(state.course.lessons, state.enrollment?.progress ?? []);
  const nextLesson =
    state.course.lessons.find((lesson) => lesson.id === progress.nextLessonId) ?? state.course.lessons[0] ?? null;

  return (
    <main className="shell" style={{ padding: "24px 0 20px" }}>
      <div className="eyebrow">{state.course.code} · Active enrolment</div>
      <div className="admin-header">
        <div>
          <h1 className="section-heading mt-0">{state.course.title}</h1>
          <p className="muted mb-0">{state.course.subtitle}</p>
        </div>
        {nextLesson ? (
          <Link className="btn" href={`/course/lessons/${nextLesson.slug}`}>
            {progress.completed === 0 ? "Start lesson 1" : "Continue learning"}
          </Link>
        ) : null}
      </div>

      <section className="card mt-3">
        <div className="grid-2">
          <div>
            <h2 style={{ fontSize: 20 }}>Your progress</h2>
            <ProgressBar percent={progress.percent} label="Lessons completed" />
            <p className="small muted mt-2 mb-0">
              {progress.completed} of {progress.total} lessons complete · Access ends{" "}
              {formatDate(state.enrollment?.expiresAt)}.
            </p>
          </div>
          <div>
            <h2 style={{ fontSize: 20 }}>Final assignment</h2>
            <p className="small muted">
              Submit one finished piece of work for human review. Pass mark {state.course.passMark}/100.
            </p>
            <Link className="btn btn-secondary btn-small" href="/assignment">
              Open assignment
            </Link>
          </div>
        </div>
      </section>

      <section className="card mt-2" aria-labelledby="course-lessons">
        <h2 className="mt-0" id="course-lessons" style={{ fontSize: 22 }}>
          Lessons
        </h2>
        <div className="lesson-list">
          {state.course.lessons.map((lesson) => {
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
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="tiny muted">{lesson.durationMins} min</span>
                  <Link className="btn btn-ghost btn-small" href={`/course/lessons/${lesson.slug}`}>
                    {done ? "Review" : "Open"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <p className="tiny muted mt-2">
        Your progress is saved on the server, so you can leave and return on any device.
      </p>
    </main>
  );
}
