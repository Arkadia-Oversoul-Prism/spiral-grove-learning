import { NextResponse, type NextRequest } from "next/server";
import { apiErrorResponse } from "@/lib/http";
import { CSRF_COOKIE, getSessionUser, issueCsrfToken, setCsrfCookie } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionUser();
    const response = NextResponse.json({ user: session?.user ?? null });
    if (!request.cookies.get(CSRF_COOKIE)?.value) {
      setCsrfCookie(response, issueCsrfToken());
    }
    return response;
  } catch (error) {
    return apiErrorResponse(error);
  }
}
