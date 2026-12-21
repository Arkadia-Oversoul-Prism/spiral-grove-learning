import { NextResponse, type NextRequest } from "next/server";
import { recordAudit } from "@/lib/audit";
import { apiErrorResponse, assertCsrf, clientIp } from "@/lib/http";
import { SESSION_COOKIE, clearAuthCookies, destroySessionByToken } from "@/lib/session";
import { hashIp } from "@/lib/tokens";

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (token) {
      await destroySessionByToken(token);
      await recordAudit({
        actorType: "SYSTEM",
        eventType: "auth.logout",
        entityType: "Session",
        entityId: token.slice(0, 8),
        ipHash: hashIp(clientIp(request)),
      });
    }
    const response = NextResponse.json({ ok: true });
    clearAuthCookies(response);
    return response;
  } catch (error) {
    return apiErrorResponse(error);
  }
}
