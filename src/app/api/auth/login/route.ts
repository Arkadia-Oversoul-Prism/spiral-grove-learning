import { NextResponse, type NextRequest } from "next/server";
import { recordAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { hashPassword, verifyPassword } from "@/lib/password";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createSession, destroySessionByToken, issueCsrfToken, setAuthCookies, SESSION_COOKIE } from "@/lib/session";
import { hashIp, sha256 } from "@/lib/tokens";
import { normalizeEmail, validatePassword } from "@/lib/validation";

let dummyHash: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword("timing-equalisation-placeholder-password");
  return dummyHash;
}

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const ip = clientIp(request);
    const ipHash = hashIp(ip);
    await enforceRateLimit(`login:ip:${ipHash}`, 20, 15 * 60, "Too many sign-in attempts from this connection.");

    const body = await readJson(request, 4000);
    const email = normalizeEmail(body.email);
    const password = validatePassword(body.password);
    await enforceRateLimit(`login:email:${email}`, 10, 15 * 60, "Too many sign-in attempts for this account.");

    const user = await db.user.findUnique({ where: { email } });
    const passwordMatches = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));

    if (!user || !passwordMatches) {
      await recordAudit({
        actorType: "SYSTEM",
        eventType: "auth.login_failed",
        entityType: "Auth",
        entityId: sha256(email).slice(0, 16),
        metadata: { reason: "invalid_credentials" },
        ipHash,
      });
      throw new ApiError(401, "invalid_credentials", "Email or password is incorrect.");
    }

    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const previousToken = request.cookies.get(SESSION_COOKIE)?.value;
    if (previousToken) await destroySessionByToken(previousToken);

    const session = await createSession(user.id, {
      ipHash,
      userAgent: request.headers.get("user-agent"),
    });
    const csrfToken = issueCsrfToken();
    const safeUser = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    };
    const response = NextResponse.json({ user: safeUser });
    setAuthCookies(response, session.token, csrfToken, session.expiresAt);

    await recordAudit({
      actorType: user.role === "ADMIN" ? "ADMIN" : "LEARNER",
      actorId: user.id,
      userId: user.id,
      eventType: "auth.login",
      entityType: "User",
      entityId: user.id,
      metadata: { role: user.role },
      ipHash,
    });

    return response;
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export function GET() {
  return NextResponse.json({ error: { code: "method_not_allowed", message: "Use POST." } }, { status: 405 });
}
