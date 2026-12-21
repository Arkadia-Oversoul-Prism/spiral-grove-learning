import { cache } from "react";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { CSRF_COOKIE, SESSION_COOKIE } from "./cookies";
import { db } from "./db";
import { isProduction } from "./env";
import { randomToken, sha256 } from "./tokens";

export { CSRF_COOKIE, SESSION_COOKIE };
export const SESSION_DAYS = 14;

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
  role: "LEARNER" | "ADMIN";
};

export type SessionUser = { user: AuthUser; sessionId: string };

export async function createSession(
  userId: string,
  meta: { ipHash?: string | null; userAgent?: string | null } = {},
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({
    data: {
      tokenHash: sha256(token),
      userId,
      expiresAt,
      ipHash: meta.ipHash ?? null,
      userAgent: meta.userAgent?.slice(0, 300) ?? null,
    },
  });
  return { token, expiresAt };
}

export async function destroySessionByToken(token: string): Promise<void> {
  await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
}

export async function sessionUserFromToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { select: { id: true, email: true, displayName: true, role: true } } },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) {
    await db.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  return { user: session.user, sessionId: session.id };
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  return sessionUserFromToken(store.get(SESSION_COOKIE)?.value);
});

export function setAuthCookies(response: NextResponse, token: string, csrfToken: string, expiresAt: Date): void {
  const secure = isProduction();
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  response.cookies.set(CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  response.cookies.set(CSRF_COOKIE, "", { httpOnly: false, path: "/", maxAge: 0 });
}

export function issueCsrfToken(): string {
  return randomToken(24);
}

export function setCsrfCookie(response: NextResponse, token: string, maxAge = 60 * 60 * 24 * 14): void {
  response.cookies.set(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}
