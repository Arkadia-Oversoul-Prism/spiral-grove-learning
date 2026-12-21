import type { AssignmentSubmission, Course } from "@prisma/client";
import { db } from "./db";
import { auditRecord } from "./audit";
import { assignmentFields, statusForScore, totalScore, validateScores } from "./assignment";
import { ApiError } from "./http";
import { requireText } from "./validation";
import { requireCourseAccess } from "./enrollment";

export type SubmissionInput = Record<string, unknown>;

export async function createSubmission(input: {
  userId: string;
  courseSlug: string;
  data: SubmissionInput;
  ipHash?: string | null;
}): Promise<AssignmentSubmission> {
  const state = await requireCourseAccess(input.userId, input.courseSlug);

  const values = {} as Record<(typeof assignmentFields)[number]["key"], string>;
  for (const field of assignmentFields) {
    values[field.key] = requireText(input.data[field.key], field.label, {
      min: field.minLength,
      max: field.maxLength,
    });
  }

  const latest = await db.assignmentSubmission.findFirst({
    where: { userId: input.userId, courseId: state.course.id },
    orderBy: { submittedAt: "desc" },
  });

  return db.$transaction(async (tx) => {
    const submission = await tx.assignmentSubmission.create({
      data: {
        userId: input.userId,
        courseId: state.course.id,
        taskBrief: values.taskBrief,
        contextSupplied: values.contextSupplied,
        firstDraft: values.firstDraft,
        reviewNotes: values.reviewNotes,
        finalWork: values.finalWork,
        reflection: values.reflection,
        status: "SUBMITTED",
        revisionNumber: latest ? latest.revisionNumber + 1 : 1,
        previousSubmissionId: latest?.id ?? null,
      },
    });

    await tx.auditEvent.create({
      data: auditRecord({
        actorType: "LEARNER",
        actorId: input.userId,
        userId: input.userId,
        eventType: "assignment.submitted",
        entityType: "AssignmentSubmission",
        entityId: submission.id,
        metadata: {
          courseId: state.course.id,
          revisionNumber: submission.revisionNumber,
          previousSubmissionId: submission.previousSubmissionId,
        },
        ipHash: input.ipHash ?? null,
      }),
    });

    return submission;
  });
}

export async function listLearnerSubmissions(userId: string, courseId: string) {
  return db.assignmentSubmission.findMany({
    where: { userId, courseId },
    orderBy: { submittedAt: "desc" },
    include: { reviewer: { select: { displayName: true } } },
  });
}

export async function reviewSubmission(input: {
  submissionId: string;
  reviewerId: string;
  scores: Record<string, unknown>;
  feedback: unknown;
  ipHash?: string | null;
}) {
  const submission = await db.assignmentSubmission.findUnique({
    where: { id: input.submissionId },
    include: { course: true },
  });
  if (!submission) throw new ApiError(404, "submission_not_found", "That submission does not exist.");

  const parsed = validateScores(input.scores);
  if ("error" in parsed) throw new ApiError(400, "validation_error", parsed.error);
  const score = totalScore(parsed.scores);
  const status = statusForScore(score, submission.course.passMark);
  const feedback = requireText(input.feedback, "Feedback", { min: 10, max: 5000 });

  return db.$transaction(async (tx) => {
    const updated = await tx.assignmentSubmission.update({
      where: { id: submission.id },
      data: {
        scoreTask: parsed.scores.task,
        scoreContext: parsed.scores.context,
        scoreDraft: parsed.scores.draft,
        scoreReview: parsed.scores.review,
        scoreFinal: parsed.scores.final,
        score,
        status,
        feedback,
        reviewedById: input.reviewerId,
        reviewedAt: new Date(),
      },
    });

    await tx.auditEvent.create({
      data: auditRecord({
        actorType: "ADMIN",
        actorId: input.reviewerId,
        userId: submission.userId,
        eventType: "assignment.reviewed",
        entityType: "AssignmentSubmission",
        entityId: submission.id,
        metadata: {
          courseId: submission.courseId,
          score,
          status,
          passMark: submission.course.passMark,
          scores: parsed.scores,
        },
        ipHash: input.ipHash ?? null,
      }),
    });

    return updated;
  });
}

export function submissionCompletion(course: Pick<Course, "passMark">, submissions: AssignmentSubmission[]) {
  const latest = submissions[0] ?? null;
  return {
    latest,
    hasSubmitted: Boolean(latest),
    isPassed: latest?.status === "PASSED",
    awaitingReview: latest?.status === "SUBMITTED",
    needsImprovement: latest?.status === "REVISION_REQUIRED",
    passMark: course.passMark,
  };
}
