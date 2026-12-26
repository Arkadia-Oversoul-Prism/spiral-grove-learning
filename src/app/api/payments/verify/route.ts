import { NextResponse, type NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse } from "@/lib/http";
import { confirmFlutterwavePayment } from "@/lib/flutterwave";
import { confirmPaystackPayment } from "@/lib/paystack";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser(request);
    const reference = request.nextUrl.searchParams.get("reference");
    const transactionId = request.nextUrl.searchParams.get("transaction_id");
    if (!reference || reference.length > 120) {
      throw new ApiError(400, "invalid_reference", "A valid payment reference is required.");
    }
    const payment = await db.payment.findFirst({
      where: { providerReference: reference, userId: user.id },
      select: { id: true, status: true, provider: true },
    });
    if (!payment) throw new ApiError(404, "payment_not_found", "That payment could not be found.");

    if (payment.status !== "PAID") {
      if (payment.provider === "FLUTTERWAVE") {
        if (!transactionId || !/^\d{1,20}$/.test(transactionId)) {
          throw new ApiError(400, "transaction_id_required", "Flutterwave did not return a valid transaction ID. Your payment will not be marked as paid without verification.");
        }
        await confirmFlutterwavePayment(reference, transactionId);
      } else if (payment.provider === "PAYSTACK") {
        await confirmPaystackPayment(reference);
      }
    }

    const updated = await db.payment.findUnique({
      where: { id: payment.id },
      select: { status: true },
    });
    return NextResponse.json({ status: updated?.status ?? payment.status });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
