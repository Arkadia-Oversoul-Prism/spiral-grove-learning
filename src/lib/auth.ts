import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { ApiError } from "./http";
import { SESSION_COOKIE, getSessionUser, sessionUserFromToken, type AuthUser } from "./session";

export async function requireUserPage(nextPath = "/dashboard"): Promise<AuthUser> {
  const session = await getSessionUser();
  if (!session) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return session.user;
}

export async function requireAdminPage(): Promise<AuthUser> {
  const session = await getSessionUser();
  if (!session) redirect("/login?next=/admin");
  if (session.user.role !== "ADMIN") redirect(session.user.role === "OPERATIONS" ? "/operations" : "/dashboard");
  return session.user;
}

export async function requireOperationsPage(): Promise<AuthUser> {
  const session = await getSessionUser();
  if (!session) redirect("/login?next=/operations");
  if (session.user.role !== "ADMIN" && session.user.role !== "OPERATIONS") redirect("/dashboard");
  return session.user;
}

export async function requireApiUser(request: NextRequest): Promise<AuthUser> {
  const session = await sessionUserFromToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) throw new ApiError(401, "not_authenticated", "Sign in to continue.");
  return session.user;
}

export async function requireApiAdmin(request: NextRequest): Promise<AuthUser> {
  const user = await requireApiUser(request);
  if (user.role !== "ADMIN") throw new ApiError(403, "forbidden", "Administrator permission is required.");
  return user;
}

export async function requireApiOperations(request: NextRequest): Promise<AuthUser> {
  const user = await requireApiUser(request);
  if (user.role !== "ADMIN" && user.role !== "OPERATIONS") throw new ApiError(403, "forbidden", "Operations permission is required.");
  return user;
}
