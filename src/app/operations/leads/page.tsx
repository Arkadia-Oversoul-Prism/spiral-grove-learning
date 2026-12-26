import { requireOperationsPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { LeadPipeline } from "@/components/LeadPipeline";

export const metadata = { title: "Lead pipeline" };
export default async function LeadsPage() {
  const actor = await requireOperationsPage();
  const leads = await db.lead.findMany({
    where: actor.role === "OPERATIONS" ? { assignedToId: actor.id } : {},
    orderBy: [{ nextFollowUpAt: "asc" }, { updatedAt: "desc" }],
    take: 250,
    include: { assignedTo: { select: { displayName: true, email: true } } },
  });
  return <LeadPipeline initialLeads={leads} />;
}
