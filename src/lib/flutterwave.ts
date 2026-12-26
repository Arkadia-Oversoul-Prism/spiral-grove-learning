import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { calculateAccessExpiry } from "@/lib/entitlements";
import { auditRecord } from "@/lib/audit";
import {
  matchesFlutterwavePayment,
  terminalFlutterwaveStatus,
  type FlutterwaveVerifiedTransaction,
} from "@/lib/flutterwave-validation";

const API = "https://api.flutterwave.com/v3";

function secretKey(): string {
  const value = process.env.FLW_SECRET_KEY;
  if (!value) throw new Error("Flutterwave is not configured.");
  return value;
}

export async function initializeFlutterwaveTransaction(input: {
  email: string;
  name: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  userId: string;
  courseId: string;
}) {
  const response = await fetch(`${API}/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: input.reference,
      amount: (input.amountKobo / 100).toFixed(2),
      currency: "NGN",
      redirect_url: input.callbackUrl,
      customer: { email: input.email, name: input.name },
      customizations: {
        title: "Spiral Grove Learning",
        description: "30-day access to the AI for Everyday Work programme",
      },
      meta: {
        userId: input.userId,
        courseId: input.courseId,
        product: "SG-MINI-001",
      },
    }),
    cache: "no-store",
  });

  const payload = await response.json() as {
    status?: string;
    message?: string;
    data?: { link?: string };
  };
  const link = payload.data?.link;
  let validHostedLink = false;
  try {
    const parsed = new URL(link ?? "");
    validHostedLink = parsed.protocol === "https:" && parsed.hostname === "checkout.flutterwave.com";
  } catch {
    validHostedLink = false;
  }
  if (!response.ok || payload.status !== "success" || !validHostedLink) {
    throw new Error("Flutterwave could not initialize this transaction.");
  }
  return { authorizationUrl: link! };
}

export async function verifyFlutterwaveTransaction(transactionId: string): Promise<FlutterwaveVerifiedTransaction> {
  if (!/^\d{1,20}$/.test(transactionId)) throw new Error("Invalid Flutterwave transaction ID.");
  const response = await fetch(`${API}/transactions/${encodeURIComponent(transactionId)}/verify`, {
    headers: { Authorization: `Bearer ${secretKey()}` },
    cache: "no-store",
  });
  const payload = await response.json() as {
    status?: string;
    data?: FlutterwaveVerifiedTransaction;
  };
  if (!response.ok || payload.status !== "success" || !payload.data) {
    throw new Error("Flutterwave transaction verification failed.");
  }
  return payload.data;
}

export async function confirmFlutterwavePayment(reference: string, transactionId: string): Promise<boolean> {
  const payment = await db.payment.findFirst({
    where: { provider: "FLUTTERWAVE", providerReference: reference },
    include: { user: { select: { id: true, email: true } }, course: true },
  });
  if (!payment) return false;
  if (payment.status === "PAID") return true;
  if (payment.status !== "PENDING") return false;

  const verified = await verifyFlutterwaveTransaction(transactionId);
  if (String(verified.id) !== transactionId) return false;

  const terminalStatus = terminalFlutterwaveStatus(verified.status);
  if (terminalStatus) {
    await db.$transaction(async (tx) => {
      const now = new Date();
      const changed = await tx.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: { status: terminalStatus, verifiedAt: now },
      });
      if (changed.count !== 1) return;
      await tx.auditEvent.create({
        data: auditRecord({
          actorType: "SYSTEM",
          userId: payment.userId,
          eventType: "payment.verification_terminal",
          entityType: "Payment",
          entityId: payment.id,
          metadata: {
            provider: "FLUTTERWAVE",
            reference,
            providerStatus: verified.status,
            resultingStatus: terminalStatus,
          },
        }),
      });
    });
    return false;
  }
  if (verified.status !== "successful") return false;

  const matched = matchesFlutterwavePayment(verified, {
    reference: payment.providerReference ?? "",
    amountKobo: payment.amountKobo,
    currency: payment.currency,
    email: payment.user.email,
  });
  if (!matched) {
    await db.$transaction(async (tx) => {
      const now = new Date();
      const changed = await tx.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: { status: "FAILED", verifiedAt: now },
      });
      if (changed.count !== 1) return;
      await tx.auditEvent.create({
        data: auditRecord({
          actorType: "SYSTEM",
          userId: payment.userId,
          eventType: "payment.verification_rejected",
          entityType: "Payment",
          entityId: payment.id,
          metadata: {
            provider: "FLUTTERWAVE",
            reference,
            providerTransactionId: verified.id,
            reason: "verified_transaction_did_not_match_order",
            verifiedStatus: verified.status,
            verifiedAmountNaira: verified.amount,
            verifiedCurrency: verified.currency,
          },
        }),
      });
    });
    return false;
  }

  await db.$transaction(async (tx) => {
    const now = new Date();
    const claimed = await tx.payment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: {
        status: "PAID",
        verifiedAt: now,
        metadata: {
          providerTransactionId: verified.id,
          flutterwaveReference: verified.flw_ref ?? null,
          paymentType: verified.payment_type ?? null,
          chargedAmountNaira: verified.charged_amount ?? verified.amount,
        },
      },
    });
    if (claimed.count !== 1) return;

    const expiresAt = calculateAccessExpiry(now, payment.course.accessDays);
    const enrollment = await tx.enrollment.upsert({
      where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
      create: {
        userId: payment.userId,
        courseId: payment.courseId,
        status: "ACTIVE",
        source: "FLUTTERWAVE",
        notes: `Flutterwave reference: ${reference}`,
        startsAt: now,
        expiresAt,
        activatedAt: now,
      },
      update: {
        status: "ACTIVE",
        source: "FLUTTERWAVE",
        notes: `Flutterwave reference: ${reference}`,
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
          provider: "FLUTTERWAVE",
          reference,
          providerTransactionId: verified.id,
          requestedAmountKobo: payment.amountKobo,
          verifiedAmountNaira: verified.amount,
          chargedAmountNaira: verified.charged_amount ?? verified.amount,
          currency: payment.currency,
          paymentType: verified.payment_type ?? null,
          enrollmentId: enrollment.id,
          accessDays: payment.course.accessDays,
          startsAt: now.toISOString(),
          expiresAt: expiresAt.toISOString(),
        },
      }),
    });
  });
  return true;
}

export function verifyFlutterwaveWebhook(signature: string | null): boolean {
  const expected = process.env.FLW_SECRET_HASH;
  if (!expected || !signature) return false;
  const left = Buffer.from(expected, "utf8");
  const right = Buffer.from(signature, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}
