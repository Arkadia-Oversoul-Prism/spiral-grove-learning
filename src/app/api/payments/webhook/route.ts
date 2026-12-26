import { NextResponse, type NextRequest } from "next/server";
import { confirmFlutterwavePayment, verifyFlutterwaveWebhook } from "@/lib/flutterwave";
import { confirmPaystackPayment, verifyPaystackWebhook } from "@/lib/paystack";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  // Preserve the existing Paystack endpoint for historical pending attempts.
  const paystackSignature =
    request.headers.get("paystack-signature") ??
    request.headers.get("x-paystack-signature");
  if (paystackSignature) {
    if (!verifyPaystackWebhook(rawBody, paystackSignature)) {
      return NextResponse.json({ received: false }, { status: 401 });
    }
    let event: { event?: string; data?: { reference?: string } };
    try {
      event = JSON.parse(rawBody) as typeof event;
    } catch {
      return NextResponse.json({ received: false }, { status: 400 });
    }
    if (event.event === "charge.success") {
      const reference = event.data?.reference;
      if (!reference || typeof reference !== "string" || reference.length > 120) {
        return NextResponse.json({ received: false }, { status: 400 });
      }
      try {
        await confirmPaystackPayment(reference);
      } catch (error) {
        console.error("Paystack webhook processing failed:", error instanceof Error ? error.message : "unknown");
        return NextResponse.json({ received: false }, { status: 500 });
      }
    }
    return NextResponse.json({ received: true });
  }

  if (!verifyFlutterwaveWebhook(request.headers.get("verif-hash"))) {
    return NextResponse.json({ received: false }, { status: 401 });
  }

  let event: {
    event?: string;
    data?: { id?: number | string; tx_ref?: string; status?: string };
  };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  if (event.event === "charge.completed") {
    const reference = event.data?.tx_ref;
    const transactionId = event.data?.id;
    if (
      !reference ||
      typeof reference !== "string" ||
      reference.length > 120 ||
      (typeof transactionId !== "number" && typeof transactionId !== "string")
    ) {
      return NextResponse.json({ received: false }, { status: 400 });
    }
    try {
      await confirmFlutterwavePayment(reference, String(transactionId));
    } catch (error) {
      console.error("Flutterwave webhook processing failed:", error instanceof Error ? error.message : "unknown");
      return NextResponse.json({ received: false }, { status: 500 });
    }
  }
  return NextResponse.json({ received: true });
}
