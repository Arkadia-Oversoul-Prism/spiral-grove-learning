import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LessonBody } from "@/components/LessonBody";
import { LessonCompleteButton } from "@/components/LessonCompleteButton";
import { requireUserPage } from "@/lib/auth";
import { foundingCourse } from "@/lib/course";
import { parseLessonContent } from "@/lib/course-content";
import { getLearnerCourseState } from "@/lib/enrollment";

export const metadata = { title: "Lesson" };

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
  const completed = Boolean(
    state.enrollment?.progress.find((row) => row.lessonId === lesson.id && row.completedAt),
  );
  const previous = index > 0 ? lessons[index - 1]! : null;
  const next = index < lessons.length - 1 ? lessons[index + 1]! : null;

  return (
    <main className="narrow" style={{ padding: "22px 0 30px" }}>
      <p className="tiny muted">
        <Link href="/course">← Course overview</Link> · Lesson {lesson.position} of {lessons.length} ·{" "}
        {lesson.durationMins} min
      </p>
      <h1 className="section-heading mt-1">{lesson.title}</h1>
      <p className="muted">{lesson.summary}</p>

      {content ? (
        <LessonBody content={content} />
      ) : (
        <div className="card mt-2">
          <p className="pre mb-0">{lesson.content}</p>
        </div>
      )}

      <LessonCompleteButton courseSlug={state.course.slug} lessonSlug={lesson.slug} completed={completed} />

      <div className="lesson-nav">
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
            Go to the final assignment →
          </Link>
        )}
      </div>
    </main>
  );
}
