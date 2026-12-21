import type { Course, Enrollment, Lesson, LessonProgress } from "@prisma/client";
import { db } from "./db";
import { auditRecord } from "./audit";
import { ApiError } from "./http";
import { accessReason, calculateAccessExpiry, canAccessCourse, type AccessReason } from "./entitlements";

export type CourseWithLessons = Course & { lessons: Lesson[] };

export async function findPublishedCourse(slug: string): Promise<CourseWithLessons | null> {
  return db.course.findFirst({
    where: { slug, isPublished: true },
    include: { lessons: { where: { isPublished: true }, orderBy: { position: "asc" } } },
  });
}

export type LearnerCourseState = {
  course: CourseWithLessons;
  enrollment: (Enrollment & { progress: LessonProgress[] }) | null;
  hasAccess: boolean;
  reason: AccessReason;
};

export async function getLearnerCourseState(
  userId: string,
  slug: string,
): Promise<LearnerCourseState | null> {
  const course = await findPublishedCourse(slug);
  if (!course) return null;
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
    include: { progress: true },
  });
  return {
    course,
    enrollment,
    hasAccess: enrollment ? canAccessCourse(enrollment) : false,
    reason: accessReason(enrollment),
  };
}

export async function requireCourseAccess(userId: string, slug: string): Promise<LearnerCourseState> {
  const state = await getLearnerCourseState(userId, slug);
  if (!state) {
    throw new ApiError(404, "course_not_found", "That course is not available.");
  }
  if (!state.enrollment) {
    throw new ApiError(403, "enrolment_required", "You need an active enrolment to access this course.");
  }
  if (!state.hasAccess) {
    throw new ApiError(403, "enrolment_inactive", "Your enrolment is not active. Contact the course administrator.");
  }
  return state;
}

export async function activateEnrollment(input: {
  userId: string;
  courseId: string;
  grantedById: string;
  source?: string;
  notes?: string | null;
  ipHash?: string | null;
}): Promise<Enrollment> {
  const course = await db.course.findUnique({ where: { id: input.courseId } });
  if (!course) throw new ApiError(404, "course_not_found", "That course does not exist.");
  const now = new Date();
  const expiresAt = calculateAccessExpiry(now, course.accessDays);

  return db.$transaction(async (tx) => {
    const enrollment = await tx.enrollment.upsert({
      where: { userId_courseId: { userId: input.userId, courseId: input.courseId } },
      create: {
        userId: input.userId,
        courseId: input.courseId,
        status: "ACTIVE",
        source: input.source ?? "ADMIN_GRANT",
        notes: input.notes ?? null,
        startsAt: now,
        expiresAt,
        activatedAt: now,
        grantedById: input.grantedById,
      },
      update: {
        status: "ACTIVE",
        source: input.source ?? "ADMIN_GRANT",
        notes: input.notes ?? null,
        startsAt: now,
        expiresAt,
        activatedAt: now,
        grantedById: input.grantedById,
      },
    });

    await tx.auditEvent.create({
      data: auditRecord({
        actorType: "ADMIN",
        actorId: input.grantedById,
        userId: input.userId,
        eventType: "enrollment.activated",
        entityType: "Enrollment",
        entityId: enrollment.id,
        metadata: {
          courseId: input.courseId,
          source: enrollment.source,
          expiresAt: expiresAt.toISOString(),
        },
        ipHash: input.ipHash ?? null,
      }),
    });

    return enrollment;
  });
}

export async function suspendEnrollment(input: {
  enrollmentId: string;
  actorId: string;
  reason?: string | null;
  ipHash?: string | null;
}): Promise<Enrollment> {
  const existing = await db.enrollment.findUnique({ where: { id: input.enrollmentId } });
  if (!existing) throw new ApiError(404, "enrolment_not_found", "That enrolment does not exist.");
  return db.$transaction(async (tx) => {
    const enrollment = await tx.enrollment.update({
      where: { id: input.enrollmentId },
      data: { status: "SUSPENDED", notes: input.reason ?? existing.notes },
    });
    await tx.auditEvent.create({
      data: auditRecord({
        actorType: "ADMIN",
        actorId: input.actorId,
        userId: enrollment.userId,
        eventType: "enrollment.suspended",
        entityType: "Enrollment",
        entityId: enrollment.id,
        metadata: { courseId: enrollment.courseId, reason: input.reason ?? null },
        ipHash: input.ipHash ?? null,
      }),
    });
    return enrollment;
  });
}

export { summarizeProgress } from "./entitlements";
