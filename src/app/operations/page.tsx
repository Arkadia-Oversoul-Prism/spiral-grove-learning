import Link from "next/link";
import { requireOperationsPage } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Operations overview" };
export default async function OperationsHome() {
  const actor = await requireOperationsPage();
  const where = actor.role === "OPERATIONS" ? { assignedToId: actor.id } : {};
  const [total, newLeads, followUps, qualified, converted] = await Promise.all([
    db.lead.count({ where }),
    db.lead.count({ where: { ...where, stage: "NEW" } }),
    db.lead.count({ where: { ...where, nextFollowUpAt: { lte: new Date() }, stage: { notIn: ["CONVERTED", "LOST"] } } }),
    db.lead.count({ where: { ...where, stage: "QUALIFIED" } }),
    db.lead.count({ where: { ...where, stage: "CONVERTED" } }),
  ]);
  return <section><div className="admin-header"><div><p className="section-index mb-0">Commercial pulse</p><h2 className="display-md">Relationships, not just registrations.</h2></div><Link className="btn" href="/operations/leads">Open lead pipeline</Link></div>
    <div className="detail-grid mt-2"><div className="card"><p className="briefing-value">{total}</p><p className="briefing-label">Assigned leads</p></div><div className="card"><p className="briefing-value">{newLeads}</p><p className="briefing-label">New enquiries</p></div><div className="card"><p className="briefing-value">{followUps}</p><p className="briefing-label">Follow-ups due</p></div><div className="card"><p className="briefing-value">{qualified}</p><p className="briefing-label">Qualified prospects</p></div><div className="card"><p className="briefing-value">{converted}</p><p className="briefing-label">Converted</p></div></div>
    <p className="small muted mt-2">Operations users can manage assigned prospects and follow-ups. They cannot access learner assessments, issue manual enrolments, change payment records, or administer accounts.</p>
  </section>;
}
