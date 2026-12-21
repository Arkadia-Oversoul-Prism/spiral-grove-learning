import { NextResponse, type NextRequest } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { ApiError, apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { reviewSubmission } from "@/lib/submissions";
import { hashIp } from "@/lib/tokens";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertCsrf(request);
    const admin = await requireApiAdmin(request);
    const { id } = await context.params;
    const body = await readJson(request, 12_000);

    if (!body.scores || typeof body.scores !== "object" || Array.isArray(body.scores)) {
      throw new ApiError(400, "validation_error", "Rubric scores are required.");
    }

    const updated = await reviewSubmission({
      submissionId: id,
      reviewerId: admin.id,
      scores: body.scores as Record<string, unknown>,
      feedback: body.feedback,
      ipHash: hashIp(clientIp(request)),
    });

    return NextResponse.json({
      id: updated.id,
      score: updated.score,
      status: updated.status,
      reviewedAt: updated.reviewedAt,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
