import { NextResponse, type NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse } from "@/lib/http";
import { confirmPaystackPayment } from "@/lib/paystack";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser(request);
    const reference = request.nextUrl.searchParams.get("reference");
    if (!reference || reference.length > 100) {
      throw new ApiError(400, "invalid_reference", "A valid payment reference is required.");
    }
    const payment = await db.payment.findFirst({
      where: { providerReference: reference, userId: user.id },
      select: { id: true, status: true },
    });
    if (!payment) throw new ApiError(404, "payment_not_found", "That payment could not be found.");
    if (payment.status !== "PAID") await confirmPaystackPayment(reference);
    const updated = await db.payment.findUnique({
      where: { id: payment.id },
      select: { status: true },
    });
    return NextResponse.json({ status: updated?.status ?? payment.status });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
