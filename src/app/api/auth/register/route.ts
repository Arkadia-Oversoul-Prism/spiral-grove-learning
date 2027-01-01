import { NextResponse, type NextRequest } from "next/server";
import { recordAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { hashPassword } from "@/lib/password";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  createSession,
  destroySessionByToken,
  issueCsrfToken,
  setAuthCookies,
  SESSION_COOKIE,
} from "@/lib/session";
import { hashIp } from "@/lib/tokens";
import { normalizeEmail, validateDisplayName, validatePassword } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const ip = clientIp(request);
    const ipHash = hashIp(ip);
    await enforceRateLimit(`register:ip:${ipHash}`, 10, 60 * 60, "Too many registrations from this connection.");

    const body = await readJson(request, 4000);
    const email = normalizeEmail(body.email);
    const password = validatePassword(body.password);
    const displayName = validateDisplayName(body.displayName);
    if (body.marketingEmailOptIn !== undefined && typeof body.marketingEmailOptIn !== "boolean") {
      throw new ApiError(400, "invalid_marketing_consent", "Marketing email preference must be a boolean.");
    }
    const marketingEmailOptIn = body.marketingEmailOptIn === true;

    await enforceRateLimit(`register:email:${email}`, 5, 60 * 60, "Too many registration attempts for this email.");

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, "email_in_use", "An account with this email already exists. Sign in instead.");
    }

    const passwordHash = await hashPassword(password);
    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          displayName,
          passwordHash,
          role: "LEARNER",
        },
        select: { id: true, email: true, displayName: true, role: true },
      });

      if (marketingEmailOptIn) {
        await tx.emailMarketingConsent.create({
          data: {
            userId: created.id,
            noticeVersion: "2027-01-01",
            source: "PUBLIC_SIGNUP",
            ipHash,
          },
        });
      }

      return created;
    });

    const previousToken = request.cookies.get(SESSION_COOKIE)?.value;
    if (previousToken) await destroySessionByToken(previousToken);

    const session = await createSession(user.id, {
      ipHash,
      userAgent: request.headers.get("user-agent"),
    });
    const csrfToken = issueCsrfToken();
    const response = NextResponse.json({ user }, { status: 201 });
    setAuthCookies(response, session.token, csrfToken, session.expiresAt);

    await recordAudit({
      actorType: "LEARNER",
      actorId: user.id,
      userId: user.id,
      eventType: "user.registered",
      entityType: "User",
      entityId: user.id,
      metadata: { role: user.role },
      ipHash,
    });

    if (marketingEmailOptIn) {
      await recordAudit({
        actorType: "LEARNER",
        actorId: user.id,
        userId: user.id,
        eventType: "user.marketing_email_opted_in",
        entityType: "User",
        entityId: user.id,
        metadata: { noticeVersion: "2027-01-01", source: "PUBLIC_SIGNUP" },
        ipHash,
      });
    }

    return response;
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export function GET() {
  return NextResponse.json({ error: { code: "method_not_allowed", message: "Use POST." } }, { status: 405 });
}
