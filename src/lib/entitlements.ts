import type { Lesson, LessonProgress } from "@prisma/client";

export type EnrolmentAccess = {
  status: "PENDING" | "ACTIVE" | "COMPLETED" | "SUSPENDED" | "EXPIRED";
  startsAt: Date | null;
  expiresAt: Date | null;
};

export type AccessReason =
  | "OK"
  | "NO_ENROLMENT"
  | "PENDING"
  | "NOT_STARTED"
  | "EXPIRED"
  | "SUSPENDED"
  | "COMPLETED";

/**
 * Single source of truth for course access. Every lesson, progress, and
 * assignment operation must pass through this policy on the server.
 */
export function canAccessCourse(enrolment: EnrolmentAccess, now: Date = new Date()): boolean {
  if (enrolment.status !== "ACTIVE") return false;
  if (enrolment.startsAt && enrolment.startsAt > now) return false;
  if (enrolment.expiresAt && enrolment.expiresAt <= now) return false;
  return true;
}

export function accessReason(enrolment: EnrolmentAccess | null, now: Date = new Date()): AccessReason {
  if (!enrolment) return "NO_ENROLMENT";
  if (enrolment.status === "PENDING") return "PENDING";
  if (enrolment.status === "SUSPENDED") return "SUSPENDED";
  if (enrolment.status === "COMPLETED") return "COMPLETED";
  if (enrolment.status === "EXPIRED") return "EXPIRED";
  if (enrolment.startsAt && enrolment.startsAt > now) return "NOT_STARTED";
  if (enrolment.expiresAt && enrolment.expiresAt <= now) return "EXPIRED";
  return "OK";
}

export function calculateAccessExpiry(start: Date, accessDays: number): Date {
  if (!Number.isInteger(accessDays) || accessDays < 1) {
    throw new Error("accessDays must be a positive integer");
  }
  const expiry = new Date(start);
  expiry.setUTCDate(expiry.getUTCDate() + accessDays);
  return expiry;
}

export const accessReasonMessage: Record<AccessReason, string> = {
  OK: "Your enrolment is active.",
  NO_ENROLMENT: "You do not have an enrolment for this course yet.",
  PENDING: "Your enrolment is pending activation.",
  NOT_STARTED: "Your enrolment has not started yet.",
  EXPIRED: "Your 30-day access period has ended.",
  SUSPENDED: "Your enrolment has been suspended. Contact the course administrator.",
  COMPLETED: "This enrolment has been marked complete.",
};

export function summarizeProgress(
  lessons: Pick<Lesson, "id" | "position">[],
  progress: Pick<LessonProgress, "lessonId" | "completedAt">[],
) {
  const completedIds = new Set(progress.filter((row) => row.completedAt).map((row) => row.lessonId));
  const completed = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const total = lessons.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const nextLesson = lessons.find((lesson) => !completedIds.has(lesson.id)) ?? null;
  return {
    completed,
    total,
    percent,
    completedIds,
    nextLessonId: nextLesson?.id ?? null,
    allComplete: total > 0 && completed === total,
  };
}
