import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Commercial report" };

function naira(amountKobo: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(amountKobo / 100);
}

export default async function CommercialReportPage() {
  await requireAdminPage();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [allPaid, monthPaid, refunded, pending, failed, totalLeads, newLeads, qualified, converted, lost, recentPaid] = await Promise.all([
    db.payment.aggregate({ where: { status: "PAID" }, _sum: { amountKobo: true }, _count: { _all: true } }),
    db.payment.aggregate({ where: { status: "PAID", verifiedAt: { gte: monthStart } }, _sum: { amountKobo: true }, _count: { _all: true } }),
    db.payment.aggregate({ where: { status: "REFUNDED" }, _sum: { amountKobo: true }, _count: { _all: true } }),
    db.payment.count({ where: { status: "PENDING" } }),
    db.payment.count({ where: { status: "FAILED" } }),
    db.lead.count(),
    db.lead.count({ where: { stage: "NEW" } }),
    db.lead.count({ where: { stage: "QUALIFIED" } }),
    db.lead.count({ where: { stage: "CONVERTED" } }),
    db.lead.count({ where: { stage: "LOST" } }),
    db.payment.findMany({ where: { status: "PAID" }, orderBy: { verifiedAt: "desc" }, take: 10, select: { id: true, amountKobo: true, currency: true, provider: true, verifiedAt: true, course: { select: { title: true } } } }),
  ]);
  const paidKobo = allPaid._sum.amountKobo ?? 0;
  const refundedKobo = refunded._sum.amountKobo ?? 0;
  const conversion = totalLeads ? Math.round((converted / totalLeads) * 100) : 0;
  return <section><div className="admin-header"><div><p className="section-index mb-0">Commercial intelligence</p><h2 className="display-md">Revenue and enquiry report</h2><p className="small muted">Verified payment records and lead-pipeline counts. Complimentary enrolments are not counted as revenue.</p></div></div>
    <h3>Verified payments</h3><div className="detail-grid mt-2">
      <div className="card"><p className="briefing-value">{naira(paidKobo)}</p><p className="briefing-label">Gross verified payments · all time</p></div>
      <div className="card"><p className="briefing-value">{naira(monthPaid._sum.amountKobo ?? 0)}</p><p className="briefing-label">Verified this month</p></div>
      <div className="card"><p className="briefing-value">{naira(Math.max(0, paidKobo - refundedKobo))}</p><p className="briefing-label">Net after recorded refunds</p></div>
      <div className="card"><p className="briefing-value">{allPaid._count._all}</p><p className="briefing-label">Successful transactions</p></div>
      <div className="card"><p className="briefing-value">{pending}</p><p className="briefing-label">Pending transactions</p></div>
      <div className="card"><p className="briefing-value">{failed}</p><p className="briefing-label">Failed transactions</p></div>
      <div className="card"><p className="briefing-value">{refunded._count._all} · {naira(refundedKobo)}</p><p className="briefing-label">Recorded refunds</p></div>
    </div>
    <h3 className="mt-3">Lead funnel</h3><div className="detail-grid mt-2">
      <div className="card"><p className="briefing-value">{totalLeads}</p><p className="briefing-label">Total leads</p></div>
      <div className="card"><p className="briefing-value">{newLeads}</p><p className="briefing-label">New</p></div>
      <div className="card"><p className="briefing-value">{qualified}</p><p className="briefing-label">Qualified</p></div>
      <div className="card"><p className="briefing-value">{converted}</p><p className="briefing-label">Converted</p></div>
      <div className="card"><p className="briefing-value">{lost}</p><p className="briefing-label">Lost</p></div>
      <div className="card"><p className="briefing-value">{conversion}%</p><p className="briefing-label">Lead conversion rate</p></div>
    </div>
    <h3 className="mt-3">Latest verified transactions</h3>{recentPaid.length ? <div className="table-wrap"><table><thead><tr><th>Verified</th><th>Programme</th><th>Provider</th><th>Amount</th></tr></thead><tbody>{recentPaid.map(payment => <tr key={payment.id}><td>{payment.verifiedAt ? payment.verifiedAt.toLocaleDateString("en-NG") : "—"}</td><td>{payment.course.title}</td><td>{payment.provider}</td><td>{naira(payment.amountKobo)}</td></tr>)}</tbody></table></div> : <p className="muted">No verified online payments have been recorded yet.</p>}
    <p className="small muted mt-2">Report values are calculated from production database records at request time. Payment totals reflect recorded transaction statuses; reconcile with Flutterwave settlement reports before accounting or payout decisions.</p>
  </section>;
}
