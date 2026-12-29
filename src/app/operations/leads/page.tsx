import { requireOperationsPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { LeadPipeline } from "@/components/LeadPipeline";

export const metadata = { title: "Lead pipeline" };
export default async function LeadsPage() {
  const actor = await requireOperationsPage();
  const [leads, members] = await Promise.all([
    db.lead.findMany({ where: actor.role === "OPERATIONS" ? { OR: [{ assignedToId: actor.id }, { assignedToId: null }] } : {}, orderBy: [{ nextFollowUpAt: "asc" }, { updatedAt: "desc" }], take: 250, include: { assignedTo: { select: { displayName: true, email: true } }, activities: { orderBy: { createdAt: "desc" }, take: 20, include: { actor: { select: { displayName: true, email: true } } } }, consents: { orderBy: { grantedAt: "desc" } } } }),
    actor.role === "ADMIN" ? db.user.findMany({ where: { role: "OPERATIONS" }, select: { id: true, email: true, displayName: true }, orderBy: { displayName: "asc" } }) : Promise.resolve([]),
  ]);
  return <LeadPipeline initialLeads={leads} members={members} canAssign={actor.role === "ADMIN"} canClaim={actor.role === "OPERATIONS"} />;
}
