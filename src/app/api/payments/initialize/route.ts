import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse, assertCsrf, readJson } from "@/lib/http";
import { initializePaystackTransaction } from "@/lib/paystack";
import { requireText } from "@/lib/validation";
import { appUrl } from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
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
    if (!process.env.PAYSTACK_SECRET_KEY) {
      throw new ApiError(503, "payments_not_configured", "Online payments are being configured. Please check back shortly.");
    }

    const reference = `sg_${Date.now()}_${randomBytes(12).toString("hex")}`;
    const idempotencyKey = randomBytes(24).toString("hex");
    const payment = await db.payment.create({
      data: {
        userId: user.id,
        courseId: course.id,
        provider: "PAYSTACK",
        providerReference: reference,
        idempotencyKey,
        amountKobo: course.priceKobo,
        currency: course.currency,
        status: "PENDING",
      },
    });

    try {
      const initialized = await initializePaystackTransaction({
        email: user.email,
        amountKobo: course.priceKobo,
        reference,
        callbackUrl: `${appUrl()}/payment/complete`,
        userId: user.id,
        courseId: course.id,
      });
      return NextResponse.json({ authorizationUrl: initialized.authorization_url, reference });
    } catch {
      // Keep the attempt pending: a network timeout can happen after Paystack has created
      // the transaction. A verified webhook or callback may still safely fulfil it.
      throw new ApiError(502, "checkout_unavailable", "Paystack checkout could not be reached. Please retry shortly; do not assume a payment was taken.");
    }
  } catch (error) {
    return apiErrorResponse(error);
  }
}
