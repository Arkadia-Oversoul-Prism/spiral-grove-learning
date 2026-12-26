import { NextResponse, type NextRequest } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { recordAudit } from "@/lib/audit";
import { hashIp } from "@/lib/tokens";
import { normalizeEmail, requireText } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    await requireApiAdmin(request);
    const members = await db.user.findMany({ where: { role: { in: ["ADMIN", "OPERATIONS"] } }, select: { id: true, email: true, displayName: true, role: true, createdAt: true }, orderBy: { createdAt: "asc" } });
    return NextResponse.json({ members });
  } catch (error) { return apiErrorResponse(error); }
}

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const actor = await requireApiAdmin(request);
    const body = await readJson(request, 2000);
    const email = normalizeEmail(body.email);
    const role = requireText(body.role, "Role", { min: 1, max: 20 });
    if (role !== "OPERATIONS" && role !== "LEARNER") throw new ApiError(400, "invalid_role", "Only Operations access can be granted or removed here.");
    const target = await db.user.findUnique({ where: { email }, select: { id: true, email: true, displayName: true, role: true } });
    if (!target) throw new ApiError(404, "user_not_found", "That person must register a learner account before team access can be assigned.");
    if (target.role === "ADMIN") throw new ApiError(409, "admin_protected", "Administrator access cannot be changed from this screen.");
    const updated = await db.user.update({ where: { id: target.id }, data: { role }, select: { id: true, email: true, displayName: true, role: true } });
    await recordAudit({ actorType: "ADMIN", actorId: actor.id, userId: actor.id, eventType: role === "OPERATIONS" ? "OPERATIONS_ACCESS_GRANTED" : "OPERATIONS_ACCESS_REVOKED", entityType: "User", entityId: target.id, metadata: { targetEmail: target.email, previousRole: target.role, role }, ipHash: hashIp(clientIp(request)) });
    return NextResponse.json({ member: updated });
  } catch (error) { return apiErrorResponse(error); }
}
