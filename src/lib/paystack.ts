import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { calculateAccessExpiry } from "@/lib/entitlements";
import { auditRecord } from "@/lib/audit";

const API = "https://api.paystack.co";

function secretKey(): string {
  const value = process.env.PAYSTACK_SECRET_KEY;
  if (!value) throw new Error("Paystack is not configured.");
  return value;
}

export async function initializePaystackTransaction(input: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  userId: string;
  courseId: string;
}) {
  const response = await fetch(`${API}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: input.amountKobo,
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: {
        userId: input.userId,
        courseId: input.courseId,
        product: "SG-MINI-001",
      },
    }),
    cache: "no-store",
  });
  const payload = await response.json() as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string; access_code?: string; reference?: string };
  };
  if (!response.ok || !payload.status || !payload.data?.authorization_url) {
    throw new Error("Paystack could not initialize this transaction.");
  }
  return payload.data;
}

type VerifiedTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  customer?: { email?: string };
};

export async function verifyPaystackTransaction(reference: string): Promise<VerifiedTransaction> {
  const response = await fetch(
    `${API}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${secretKey()}` },
      cache: "no-store",
    },
  );
  const payload = await response.json() as { status?: boolean; data?: VerifiedTransaction };
  if (!response.ok || !payload.status || !payload.data) {
    throw new Error("Paystack transaction verification failed.");
  }
  return payload.data;
}

export async function confirmPaystackPayment(reference: string): Promise<boolean> {
  const payment = await db.payment.findUnique({
    where: { providerReference: reference },
    include: { user: { select: { id: true, email: true } }, course: true },
  });
  if (!payment) return false;
  if (payment.status === "PAID") return true;

  const verified = await verifyPaystackTransaction(reference);
  if (verified.status !== "success") {
    await db.payment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: { status: "FAILED", verifiedAt: new Date() },
    });
    return false;
  }
  if (
    verified.reference !== payment.providerReference ||
    verified.amount !== payment.amountKobo ||
    verified.currency !== payment.currency ||
    verified.customer?.email?.toLowerCase() !== payment.user.email.toLowerCase()
  ) {
    return false;
  }

  await db.$transaction(async (tx) => {
    const now = new Date();
    const claimed = await tx.payment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: { status: "PAID", verifiedAt: now },
    });
    if (claimed.count !== 1) return;

    const expiresAt = calculateAccessExpiry(now, payment.course.accessDays);
    const enrollment = await tx.enrollment.upsert({
      where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
      create: {
        userId: payment.userId,
        courseId: payment.courseId,
        status: "ACTIVE",
        source: "PAYSTACK",
        notes: `Paystack reference: ${reference}`,
        startsAt: now,
        expiresAt,
        activatedAt: now,
      },
      update: {
        status: "ACTIVE",
        source: "PAYSTACK",
        notes: `Paystack reference: ${reference}`,
        startsAt: now,
        expiresAt,
        activatedAt: now,
        grantedById: null,
      },
    });

    await tx.payment.update({
      where: { id: payment.id },
      data: { enrollmentId: enrollment.id },
    });
    await tx.auditEvent.create({
      data: auditRecord({
        actorType: "SYSTEM",
        actorId: null,
        userId: payment.userId,
        eventType: "payment.verified_and_enrollment_activated",
        entityType: "Payment",
        entityId: payment.id,
        metadata: {
          provider: "PAYSTACK",
          reference,
          amountKobo: payment.amountKobo,
          currency: payment.currency,
          enrollmentId: enrollment.id,
          expiresAt: expiresAt.toISOString(),
        },
      }),
    });
  });
  return true;
}

function safeHexEqual(a: string, b: string): boolean {
  if (!/^[a-f0-9]{128}$/i.test(a) || !/^[a-f0-9]{128}$/i.test(b)) return false;
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyPaystackWebhook(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;

  // Current Paystack webhook signing-secret format: t=<unix>,v1=<key-id>:<hex>.
  if (signature.includes("t=") && signature.includes("v1=")) {
    const parts = signature.split(",");
    const timestamp = parts.find((part) => part.startsWith("t="))?.slice(2);
    const signatures = parts
      .filter((part) => part.startsWith("v1="))
      .map((part) => part.slice(3).split(":").pop() ?? "");
    const seconds = Number(timestamp);
    if (!Number.isFinite(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300) return false;
    const signingSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
    if (!signingSecret) return false;
    const expected = createHmac("sha512", signingSecret)
      .update(`${timestamp}.${rawBody}`)
      .digest("hex");
    return signatures.some((candidate) => safeHexEqual(candidate, expected));
  }

  // Legacy x-paystack-signature uses the Paystack secret key over the raw body.
  try {
    const expected = createHmac("sha512", secretKey()).update(rawBody).digest("hex");
    return safeHexEqual(signature, expected);
  } catch {
    return false;
  }
}
