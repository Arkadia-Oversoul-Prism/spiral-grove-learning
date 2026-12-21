import { NextResponse, type NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createSubmission } from "@/lib/submissions";
import { hashIp } from "@/lib/tokens";
import { requireText } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const user = await requireApiUser(request);
    const ipHash = hashIp(clientIp(request));
    await enforceRateLimit(`submission:user:${user.id}`, 10, 60 * 60, "You have submitted several times recently.");

    const body = await readJson(request, 32_000);
    const courseSlug = requireText(body.courseSlug, "Course", { min: 1, max: 120 });
    const submission = await createSubmission({
      userId: user.id,
      courseSlug,
      data: body,
      ipHash,
    });

    return NextResponse.json(
      {
        id: submission.id,
        status: submission.status,
        revisionNumber: submission.revisionNumber,
      },
      { status: 201 },
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}
