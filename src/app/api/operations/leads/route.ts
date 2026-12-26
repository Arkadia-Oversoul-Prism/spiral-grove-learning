import { NextResponse, type NextRequest } from "next/server";
import type { LeadStage, Prisma } from "@prisma/client";
import { requireApiOperations } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { recordAudit } from "@/lib/audit";
import { hashIp } from "@/lib/tokens";
import { normalizeEmail, optionalText, requireText } from "@/lib/validation";

const stages: LeadStage[] = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"];

export async function GET(request: NextRequest) {
  try {
    const actor = await requireApiOperations(request);
    const url = new URL(request.url), stage = url.searchParams.get("stage");
    if (stage && !stages.includes(stage as LeadStage)) throw new ApiError(400, "invalid_stage", "Choose a valid pipeline stage.");
    const leads = await db.lead.findMany({
      where: { ...(stage ? { stage: stage as LeadStage } : {}), ...(actor.role === "OPERATIONS" ? { assignedToId: actor.id } : {}) },
      orderBy: [{ nextFollowUpAt: "asc" }, { updatedAt: "desc" }], take: 250,
      include: { assignedTo: { select: { displayName: true, email: true } } },
    });
    return NextResponse.json({ leads });
  } catch (error) { return apiErrorResponse(error); }
}

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
    const actor = await requireApiOperations(request), body = await readJson(request, 8000);
    const action = requireText(body.action, "Action", { min: 1, max: 20 }), ipHash = hashIp(clientIp(request));
    if (action === "create") {
      const name = requireText(body.name, "Name", { min: 2, max: 100 });
      const email = body.email ? normalizeEmail(body.email) : null;
      const phone = optionalText(body.phone, "Phone", 40);
      if (!email && !phone) throw new ApiError(400, "contact_required", "Add an email address or phone number.");
      const organization = optionalText(body.organization, "Organisation", 120), source = optionalText(body.source, "Source", 80), notes = optionalText(body.notes, "Notes", 4000);
      const nextFollowUpAt = body.nextFollowUpAt ? new Date(requireText(body.nextFollowUpAt, "Follow-up date", { max: 40 })) : null;
      if (nextFollowUpAt && Number.isNaN(nextFollowUpAt.getTime())) throw new ApiError(400, "invalid_date", "Enter a valid follow-up date.");
      const lead = await db.lead.create({ data: { name, email, phone, organization, source, notes, nextFollowUpAt, assignedToId: actor.role === "OPERATIONS" ? actor.id : null, createdById: actor.id }, include: { assignedTo: { select: { displayName: true, email: true } } } });
      await recordAudit({ actorType: actor.role, actorId: actor.id, userId: actor.id, eventType: "LEAD_CREATED", entityType: "Lead", entityId: lead.id, metadata: { stage: lead.stage, source: lead.source }, ipHash });
      return NextResponse.json({ lead }, { status: 201 });
    }
    if (action === "update") {
      const id = requireText(body.id, "Lead", { min: 1, max: 60 });
      const existing = await db.lead.findUnique({ where: { id } });
      if (!existing) throw new ApiError(404, "lead_not_found", "That lead does not exist.");
      if (actor.role === "OPERATIONS" && existing.assignedToId !== actor.id) throw new ApiError(403, "not_assigned", "You can only update leads assigned to you.");
      const data: Prisma.LeadUncheckedUpdateInput = {};
      if (body.stage !== undefined) {
        if (!stages.includes(body.stage as LeadStage)) throw new ApiError(400, "invalid_stage", "Choose a valid pipeline stage.");
        data.stage = body.stage as LeadStage;
        if (body.stage === "CONTACTED") data.lastContactedAt = new Date();
      }
      if (body.notes !== undefined) data.notes = optionalText(body.notes, "Notes", 4000);
      if (body.nextFollowUpAt !== undefined) {
        if (body.nextFollowUpAt === null || body.nextFollowUpAt === "") data.nextFollowUpAt = null;
        else { const date = new Date(requireText(body.nextFollowUpAt, "Follow-up date", { max: 40 })); if (Number.isNaN(date.getTime())) throw new ApiError(400, "invalid_date", "Enter a valid follow-up date."); data.nextFollowUpAt = date; }
      }
      if (actor.role === "ADMIN" && body.assignedToId !== undefined) {
        if (body.assignedToId === null || body.assignedToId === "") data.assignedToId = null;
        else {
          const assignee = await db.user.findUnique({ where: { id: requireText(body.assignedToId, "Assignee", { max: 60 }) }, select: { id: true, role: true } });
          if (!assignee || !["ADMIN", "OPERATIONS"].includes(assignee.role)) throw new ApiError(400, "invalid_assignee", "Assign the lead to an operations team member.");
          data.assignedToId = assignee.id;
        }
      }
      const lead = await db.lead.update({ where: { id }, data, include: { assignedTo: { select: { displayName: true, email: true } } } });
      await recordAudit({ actorType: actor.role, actorId: actor.id, userId: actor.id, eventType: "LEAD_UPDATED", entityType: "Lead", entityId: lead.id, metadata: { changedFields: Object.keys(data), stage: lead.stage }, ipHash });
      return NextResponse.json({ lead });
    }
    throw new ApiError(400, "invalid_action", "Action must be create or update.");
  } catch (error) { return apiErrorResponse(error); }
}
