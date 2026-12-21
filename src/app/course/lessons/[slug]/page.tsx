import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LessonBody } from "@/components/LessonBody";
import { LessonCompleteButton } from "@/components/LessonCompleteButton";
import { requireUserPage } from "@/lib/auth";
import { foundingCourse } from "@/lib/course";
import { parseLessonContent } from "@/lib/course-content";
import { getLearnerCourseState } from "@/lib/enrollment";

export const metadata = { title: "Learning studio" };

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUserPage(`/course/lessons/${slug}`);
  const state = await getLearnerCourseState(user.id, foundingCourse.slug);
  if (!state) notFound();
  if (!state.hasAccess) redirect("/dashboard");

  const lessons = state.course.lessons;
  const index = lessons.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) notFound();
  const lesson = lessons[index]!;
  const content = parseLessonContent(lesson.content);
  const completedIds = new Set(
    (state.enrollment?.progress ?? [])
      .filter((row) => row.completedAt)
      .map((row) => row.lessonId),
  );
  const completed = completedIds.has(lesson.id);
  const previous = index > 0 ? lessons[index - 1]! : null;
  const next = index < lessons.length - 1 ? lessons[index + 1]! : null;

  return (
    <main className="shell">
      <div className="studio-layout">
        <aside className="studio-rail" aria-label="Lesson contents">
          <p className="rail-label">{state.course.title}</p>
          <ol>
            {lessons.map((item) => {
              const done = completedIds.has(item.id);
              return (
                <li key={item.id}>
                  <Link
                    className={done ? "done" : undefined}
                    href={`/course/lessons/${item.slug}`}
                    aria-current={item.id === lesson.id ? "page" : undefined}
                  >
                    <span className="rail-num">{String(item.position).padStart(2, "0")}</span>
                    <span>{item.title}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="tiny muted mt-2">
            <Link href="/course">Programme overview</Link>
          </p>
        </aside>

        <article className="studio-article">
          <header className="studio-header">
            <p className="kicker">
              Lesson {String(lesson.position).padStart(2, "0")} · {lesson.durationMins} minutes
            </p>
            <h1>{lesson.title}</h1>
            <p className="lede">{lesson.summary}</p>
            <div className="studio-meta">
              <span>{completed ? "Completed" : "In progress"}</span>
              <span>Reading studio</span>
              <span>{lesson.position} of {lessons.length}</span>
            </div>
          </header>

          {content ? (
            <LessonBody content={content} />
          ) : (
            <div className="card mt-2">
              <p className="pre mb-0">{lesson.content}</p>
            </div>
          )}

          <section className="completion-panel" aria-labelledby="completion-heading">
            <h2 id="completion-heading" className="mt-0">
              {completed ? "This lesson is complete." : "Finish this lesson."}
            </h2>
            <p className="small muted">
              Marking a lesson complete saves your progress on the server. You can reopen it at any
              time; marking it complete is not an assessment.
            </p>
            <LessonCompleteButton
              courseSlug={state.course.slug}
              lessonSlug={lesson.slug}
              completed={completed}
            />
          </section>

          <nav className="lesson-nav" aria-label="Lesson navigation">
            {previous ? (
              <Link className="btn btn-secondary btn-small" href={`/course/lessons/${previous.slug}`}>
                ← {previous.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link className="btn btn-small" href={`/course/lessons/${next.slug}`}>
                Next: {next.title} →
              </Link>
            ) : (
              <Link className="btn btn-small" href="/assignment">
                Go to the Workbench →
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
