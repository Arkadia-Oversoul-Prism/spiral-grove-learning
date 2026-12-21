import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { summarizeProgress, requireCourseAccess } from "@/lib/enrollment";
import { ApiError, apiErrorResponse, assertCsrf, readJson } from "@/lib/http";
import { requireApiUser } from "@/lib/auth";
import { validateBoolean, requireText } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const user = await requireApiUser(request);
    const body = await readJson(request, 2000);
    const courseSlug = requireText(body.courseSlug, "Course", { min: 1, max: 120 });
    const lessonSlug = requireText(body.lessonSlug, "Lesson", { min: 1, max: 120 });
    const completed = validateBoolean(body.completed, "Completed");

    const state = await requireCourseAccess(user.id, courseSlug);
    const lesson = state.course.lessons.find((item) => item.slug === lessonSlug);
    if (!lesson) {
      throw new ApiError(404, "lesson_not_found", "That lesson is not part of this course.");
    }
    const enrollmentId = state.enrollment!.id;

    await db.lessonProgress.upsert({
      where: { enrollmentId_lessonId: { enrollmentId, lessonId: lesson.id } },
      create: { enrollmentId, lessonId: lesson.id, completedAt: completed ? new Date() : null },
      update: { completedAt: completed ? new Date() : null },
    });

    const rows = await db.lessonProgress.findMany({ where: { enrollmentId } });
    const progress = summarizeProgress(state.course.lessons, rows);
    return NextResponse.json({
      ok: true,
      progress: { completed: progress.completed, total: progress.total, percent: progress.percent },
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
