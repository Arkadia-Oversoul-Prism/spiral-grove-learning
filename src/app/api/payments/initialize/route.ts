import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { auditRecord, recordAudit } from "@/lib/audit";
import { ApiError, apiErrorResponse, assertCsrf, readJson } from "@/lib/http";
import { initializeFlutterwaveTransaction } from "@/lib/flutterwave";
import { requireText } from "@/lib/validation";
import { appUrl } from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let paymentId: string | undefined;
  let reference: string | undefined;
  try {
    assertCsrf(request);
    const user = await requireApiUser(request);
    const body = await readJson(request, 2000);
    const courseSlug = requireText(body.courseSlug, "Course", { min: 1, max: 120 });
    const course = await db.course.findFirst({
      where: { slug: courseSlug, isPublished: true },
      select: { id: true, priceKobo: true, currency: true, accessDays: true },
    });
    if (!course) throw new ApiError(404, "course_not_found", "That course is not available.");

    const existing = await db.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
    });
    if (existing?.status === "ACTIVE" && existing.expiresAt && existing.expiresAt > new Date()) {
      throw new ApiError(409, "already_enrolled", "You already have active access to this course.");
    }
    if (!process.env.FLW_SECRET_KEY) {
      throw new ApiError(503, "payments_not_configured", "Online payments are being configured. Please check back shortly.");
    }

    reference = `sg_flw_${Date.now()}_${randomBytes(16).toString("hex")}`;
    const idempotencyKey = randomBytes(24).toString("hex");
    const payment = await db.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          userId: user.id,
          courseId: course.id,
          provider: "FLUTTERWAVE",
          providerReference: reference!,
          idempotencyKey,
          amountKobo: course.priceKobo,
          currency: course.currency,
          status: "PENDING",
        },
      });
      await tx.auditEvent.create({
        data: auditRecord({
          actorType: "LEARNER",
          actorId: user.id,
          userId: user.id,
          eventType: "payment.checkout_initialized",
          entityType: "Payment",
          entityId: created.id,
          metadata: {
            provider: "FLUTTERWAVE",
            reference,
            amountKobo: course.priceKobo,
            currency: course.currency,
            courseId: course.id,
          },
        }),
      });
      return created;
    });
    paymentId = payment.id;

    try {
      const previewOrigin =
        process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : appUrl();
      const initialized = await initializeFlutterwaveTransaction({
        email: user.email,
        name: user.displayName ?? user.email,
        amountKobo: course.priceKobo,
        reference,
        callbackUrl: `${previewOrigin}/payment/complete?provider=flutterwave`,
        userId: user.id,
        courseId: course.id,
      });
      return NextResponse.json({ authorizationUrl: initialized.authorizationUrl, reference });
    } catch {
      await recordAudit({
        actorType: "SYSTEM",
        userId: user.id,
        eventType: "payment.checkout_initialization_failed",
        entityType: "Payment",
        entityId: paymentId,
        metadata: { provider: "FLUTTERWAVE", reference },
      });
      throw new ApiError(502, "checkout_unavailable", "Flutterwave checkout could not be reached. Please retry shortly; do not assume a payment was taken.");
    }
  } catch (error) {
    return apiErrorResponse(error);
  }
}
