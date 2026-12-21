import { NextResponse, type NextRequest } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { activateEnrollment, suspendEnrollment } from "@/lib/enrollment";
import { ApiError, apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { hashIp } from "@/lib/tokens";
import { normalizeEmail, optionalText, requireText } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const admin = await requireApiAdmin(request);
    const body = await readJson(request, 4000);
    const action = requireText(body.action, "Action", { min: 1, max: 20 });
    const ipHash = hashIp(clientIp(request));

    if (action === "grant") {
      const email = normalizeEmail(body.email);
      const courseSlug = requireText(body.courseSlug, "Course", { min: 1, max: 120 });
      const notes = optionalText(body.notes, "Notes", 500);

      const [learner, course] = await Promise.all([
        db.user.findUnique({ where: { email }, select: { id: true, role: true } }),
        db.course.findFirst({ where: { slug: courseSlug, isPublished: true }, select: { id: true } }),
      ]);
      if (!learner) {
        throw new ApiError(404, "learner_not_found", "No learner account exists with that email. Ask them to register first.");
      }
      if (!course) {
        throw new ApiError(404, "course_not_found", "That course is not available.");
      }

      const enrollment = await activateEnrollment({
        userId: learner.id,
        courseId: course.id,
        grantedById: admin.id,
        notes,
        ipHash,
      });
      return NextResponse.json({
        enrollment: {
          id: enrollment.id,
          status: enrollment.status,
          expiresAt: enrollment.expiresAt,
        },
      });
    }

    if (action === "revoke") {
      const enrollmentId = requireText(body.enrollmentId, "Enrolment", { min: 1, max: 60 });
      const reason = optionalText(body.reason, "Reason", 500);
      const enrollment = await suspendEnrollment({
        enrollmentId,
        actorId: admin.id,
        reason,
        ipHash,
      });
      return NextResponse.json({ enrollment: { id: enrollment.id, status: enrollment.status } });
    }

    throw new ApiError(400, "invalid_action", "Action must be grant or revoke.");
  } catch (error) {
    return apiErrorResponse(error);
  }
}
