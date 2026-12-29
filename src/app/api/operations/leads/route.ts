import { NextResponse, type NextRequest } from "next/server";
import type { LeadStage, LeadActivityType, Prisma } from "@prisma/client";
import { requireApiOperations } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse, assertCsrf, clientIp, readJson } from "@/lib/http";
import { recordAudit } from "@/lib/audit";
import { hashIp } from "@/lib/tokens";
import { normalizeEmail, optionalText, requireText } from "@/lib/validation";

const stages: LeadStage[] = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"];

export async function GET(request: NextRequest) {
  try {
    const actor = await requireApiOperations(request), url = new URL(request.url), stage = url.searchParams.get("stage");
    if (stage && !stages.includes(stage as LeadStage)) throw new ApiError(400, "invalid_stage", "Choose a valid pipeline stage.");
    const leads = await db.lead.findMany({
      where: { ...(stage ? { stage: stage as LeadStage } : {}), ...(actor.role === "OPERATIONS" ? { OR: [{ assignedToId: actor.id }, { assignedToId: null }] } : {}) },
      orderBy: [{ nextFollowUpAt: "asc" }, { updatedAt: "desc" }], take: 250,
      include: { assignedTo: { select: { displayName: true, email: true } }, activities: { orderBy: { createdAt: "desc" }, take: 20, include: { actor: { select: { displayName: true, email: true } } } }, consents: { orderBy: { grantedAt: "desc" } } },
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
      const email = body.email ? normalizeEmail(body.email) : null, phone = optionalText(body.phone, "Phone", 40);
      if (!email && !phone) throw new ApiError(400, "contact_required", "Add an email address or phone number.");
      const organization = optionalText(body.organization, "Organisation", 120), source = optionalText(body.source, "Source", 80), notes = optionalText(body.notes, "Notes", 4000);
      const nextFollowUpAt = body.nextFollowUpAt ? new Date(requireText(body.nextFollowUpAt, "Follow-up date", { max: 40 })) : null;
      if (nextFollowUpAt && Number.isNaN(nextFollowUpAt.getTime())) throw new ApiError(400, "invalid_date", "Enter a valid follow-up date.");
      const lead = await db.lead.create({
        data: { name, email, phone, organization, source, notes, nextFollowUpAt, assignedToId: actor.role === "OPERATIONS" ? actor.id : null, createdById: actor.id,
          activities: { create: [{ actorId: actor.id, type: "NOTE", body: "Lead created." }, ...(notes ? [{ actorId: actor.id, type: "NOTE" as LeadActivityType, body: notes }] : []), ...(nextFollowUpAt ? [{ actorId: actor.id, type: "FOLLOW_UP" as LeadActivityType, body: "Follow-up scheduled for " + nextFollowUpAt.toISOString() }] : [])] } },
        include: { assignedTo: { select: { displayName: true, email: true } }, activities: { orderBy: { createdAt: "desc" }, include: { actor: { select: { displayName: true, email: true } } } }, consents: { orderBy: { grantedAt: "desc" } } },
      });
      await recordAudit({ actorType: actor.role, actorId: actor.id, userId: actor.id, eventType: "LEAD_CREATED", entityType: "Lead", entityId: lead.id, metadata: { stage: lead.stage, source: lead.source }, ipHash });
      return NextResponse.json({ lead }, { status: 201 });
    }
    if (action === "activity") {
      const id = requireText(body.id, "Lead", { min: 1, max: 60 });
      const existing = await db.lead.findUnique({ where: { id } });
      if (!existing) throw new ApiError(404, "lead_not_found", "That lead does not exist.");
      if (actor.role === "OPERATIONS" && existing.assignedToId !== actor.id) throw new ApiError(403, "not_assigned", "Claim this unassigned lead before recording an interaction.");
      const note = requireText(body.body, "Interaction note", { min: 2, max: 2000 });
      const type: LeadActivityType = body.type === "NOTE" ? "NOTE" : "CONTACT";
      const lead = await db.$transaction(async tx => {
        if (type === "CONTACT") await tx.lead.update({ where: { id }, data: { lastContactedAt: new Date() } });
        await tx.leadActivity.create({ data: { leadId: id, actorId: actor.id, type, body: note } });
        return tx.lead.findUniqueOrThrow({ where: { id }, include: { assignedTo: { select: { displayName: true, email: true } }, activities: { orderBy: { createdAt: "desc" }, take: 20, include: { actor: { select: { displayName: true, email: true } } } }, consents: { orderBy: { grantedAt: "desc" } } } });
      });
      await recordAudit({ actorType: actor.role, actorId: actor.id, userId: actor.id, eventType: "LEAD_ACTIVITY_RECORDED", entityType: "Lead", entityId: id, metadata: { type }, ipHash });
      return NextResponse.json({ lead });
    }
    if (action === "update") {
      const id = requireText(body.id, "Lead", { min: 1, max: 60 }), existing = await db.lead.findUnique({ where: { id } });
      if (!existing) throw new ApiError(404, "lead_not_found", "That lead does not exist.");
      const canClaim = actor.role === "OPERATIONS" && existing.assignedToId === null && body.claim === true;
      if (actor.role === "OPERATIONS" && existing.assignedToId !== actor.id && !canClaim) throw new ApiError(403, "not_assigned", "Claim this unassigned lead before updating it.");
      const data: Prisma.LeadUncheckedUpdateInput = {}, activities: { type: LeadActivityType; body: string }[] = [];
      if (canClaim) {
        data.assignedToId = actor.id;
        activities.push({ type: "CONTACT", body: "Lead claimed from the unassigned enquiry queue." });
      }
      if (body.stage !== undefined) {
        if (!stages.includes(body.stage as LeadStage)) throw new ApiError(400, "invalid_stage", "Choose a valid pipeline stage.");
        data.stage = body.stage as LeadStage;
        if (body.stage === "CONTACTED") data.lastContactedAt = new Date();
        if (body.stage !== existing.stage) activities.push({ type: "STAGE_CHANGE", body: "Stage changed from " + existing.stage + " to " + body.stage + "." });
      }
      if (body.notes !== undefined) {
        const note = optionalText(body.notes, "Notes", 4000); data.notes = note;
        if (note && note !== existing.notes) activities.push({ type: "NOTE", body: note });
      }
      if (body.nextFollowUpAt !== undefined) {
        if (body.nextFollowUpAt === null || body.nextFollowUpAt === "") { data.nextFollowUpAt = null; if (existing.nextFollowUpAt) activities.push({ type: "FOLLOW_UP", body: "Follow-up cleared." }); }
        else {
          const date = new Date(requireText(body.nextFollowUpAt, "Follow-up date", { max: 40 }));
          if (Number.isNaN(date.getTime())) throw new ApiError(400, "invalid_date", "Enter a valid follow-up date.");
          data.nextFollowUpAt = date;
          if (!existing.nextFollowUpAt || date.getTime() !== existing.nextFollowUpAt.getTime()) activities.push({ type: "FOLLOW_UP", body: "Follow-up scheduled for " + date.toISOString() });
        }
      }
      if (actor.role === "ADMIN" && body.assignedToId !== undefined) {
        if (body.assignedToId === null || body.assignedToId === "") data.assignedToId = null;
        else {
          const assignee = await db.user.findUnique({ where: { id: requireText(body.assignedToId, "Assignee", { max: 60 }) }, select: { id: true, role: true } });
          if (!assignee || !["ADMIN", "OPERATIONS"].includes(assignee.role)) throw new ApiError(400, "invalid_assignee", "Assign the lead to an operations team member.");
          data.assignedToId = assignee.id;
        }
        if (data.assignedToId !== existing.assignedToId) activities.push({ type: "CONTACT", body: "Lead ownership changed." });
      }
      const lead = await db.$transaction(async tx => {
        await tx.lead.update({ where: { id }, data });
        if (activities.length) await tx.leadActivity.createMany({ data: activities.map(item => ({ leadId: id, actorId: actor.id, type: item.type, body: item.body })) });
        return tx.lead.findUniqueOrThrow({ where: { id }, include: { assignedTo: { select: { displayName: true, email: true } }, activities: { orderBy: { createdAt: "desc" }, take: 20, include: { actor: { select: { displayName: true, email: true } } } }, consents: { orderBy: { grantedAt: "desc" } } } });
      });
      await recordAudit({ actorType: actor.role, actorId: actor.id, userId: actor.id, eventType: "LEAD_UPDATED", entityType: "Lead", entityId: lead.id, metadata: { changedFields: Object.keys(data), stage: lead.stage }, ipHash });
      return NextResponse.json({ lead });
    }
    throw new ApiError(400, "invalid_action", "Action must be create or update.");
  } catch (error) { return apiErrorResponse(error); }
}
