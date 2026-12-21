import type { SubmissionStatus } from "@prisma/client";
import { db } from "./db";
import { ApiError } from "./http";
import { getLearnerCourseState, summarizeProgress } from "./enrollment";
import { submissionCompletion, listLearnerSubmissions } from "./submissions";
import { foundingCourse } from "./course";
import { accessReasonMessage } from "./entitlements";

export async function getLearnerDashboard(userId: string) {
  const state = await getLearnerCourseState(userId, foundingCourse.slug);
  if (!state) return null;
  const progress = summarizeProgress(state.course.lessons, state.enrollment?.progress ?? []);
  const submissions = state.enrollment
    ? await listLearnerSubmissions(userId, state.course.id)
    : [];
  const completion = submissionCompletion(state.course, submissions);
  return {
    ...state,
    progress,
    completion,
    accessMessage: accessReasonMessage[state.reason],
  };
}

export async function getAdminOverview() {
  const now = new Date();
  const [learners, activeEnrollments, awaitingReview, passed, needsImprovement, recentAudit] =
    await Promise.all([
      db.user.count({ where: { role: "LEARNER" } }),
      db.enrollment.count({
        where: { status: "ACTIVE", OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
      }),
      db.assignmentSubmission.count({ where: { status: "SUBMITTED" } }),
      db.assignmentSubmission.count({ where: { status: "PASSED" } }),
      db.assignmentSubmission.count({ where: { status: "REVISION_REQUIRED" } }),
      db.auditEvent.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { user: { select: { email: true } } },
      }),
    ]);
  return { learners, activeEnrollments, awaitingReview, passed, needsImprovement, recentAudit };
}

export async function listAuditEvents(limit = 200) {
  return db.auditEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { user: { select: { email: true, displayName: true } } },
  });
}

export async function listLearners() {
  return db.user.findMany({
    where: { role: "LEARNER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      displayName: true,
      createdAt: true,
      lastLoginAt: true,
      enrollments: {
        select: { status: true, expiresAt: true, course: { select: { title: true } } },
        take: 1,
      },
      _count: { select: { submissions: true } },
    },
  });
}

export async function getLearnerDetail(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      createdAt: true,
      lastLoginAt: true,
      enrollments: {
        include: {
          course: { select: { id: true, title: true, slug: true, accessDays: true, passMark: true } },
          progress: true,
          grantedBy: { select: { email: true } },
        },
      },
      submissions: { orderBy: { submittedAt: "desc" } },
    },
  });
  if (!user) throw new ApiError(404, "learner_not_found", "That learner does not exist.");

  const enrollment = user.enrollments[0] ?? null;
  const lessons = enrollment
    ? await db.lesson.findMany({
        where: { courseId: enrollment.courseId, isPublished: true },
        orderBy: { position: "asc" },
        select: { id: true, title: true, position: true },
      })
    : [];
  const progress = summarizeProgress(lessons, enrollment?.progress ?? []);

  return { user, enrollment, lessons, progress };
}

export async function listAdminSubmissions(status?: string) {
  const valid = ["SUBMITTED", "REVIEWED", "REVISION_REQUIRED", "PASSED"];
  const filter = status && valid.includes(status) ? { status: status as SubmissionStatus } : undefined;
  return db.assignmentSubmission.findMany({
    where: filter,
    orderBy: { submittedAt: "desc" },
    take: 200,
    include: {
      user: { select: { id: true, email: true, displayName: true } },
      course: { select: { title: true, passMark: true } },
    },
  });
}

export async function getAdminSubmission(submissionId: string) {
  const submission = await db.assignmentSubmission.findUnique({
    where: { id: submissionId },
    include: {
      user: { select: { id: true, email: true, displayName: true } },
      course: true,
      reviewer: { select: { email: true, displayName: true } },
      previousSubmission: { select: { id: true, revisionNumber: true } },
      revisions: { select: { id: true, revisionNumber: true, submittedAt: true, status: true } },
    },
  });
  if (!submission) throw new ApiError(404, "submission_not_found", "That submission does not exist.");
  return submission;
}

export async function findLearnerByEmail(email: string) {
  return db.user.findUnique({ where: { email } });
}

export async function listEnrollments() {
  return db.enrollment.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      user: { select: { id: true, email: true, displayName: true } },
      course: { select: { id: true, title: true, slug: true } },
      grantedBy: { select: { email: true } },
      _count: { select: { progress: true } },
    },
  });
}
