import { NextResponse, type NextRequest } from "next/server";
import { confirmPaystackPayment, verifyPaystackWebhook } from "@/lib/paystack";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature =
    request.headers.get("x-paystack-signature") ??
    request.headers.get("paystack-signature");
  if (!verifyPaystackWebhook(rawBody, signature)) {
    return NextResponse.json({ received: false }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    try {
      await confirmPaystackPayment(event.data.reference);
    } catch (error) {
      console.error("Paystack webhook processing failed:", error instanceof Error ? error.message : "unknown");
      return NextResponse.json({ received: false }, { status: 500 });
    }
  }
  return NextResponse.json({ received: true });
}
