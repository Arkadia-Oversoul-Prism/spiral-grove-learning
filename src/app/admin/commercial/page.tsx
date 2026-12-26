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
  const verified = { verifiedAt: { not: null } } as const;
  const [paid, monthPaid, refunded, pending, failed, abandoned, totalLeads, newLeads, qualified, converted, lost, recentPayments] = await Promise.all([
    db.payment.aggregate({ where: { status: "PAID", ...verified }, _sum: { amountKobo: true }, _count: { _all: true } }),
    db.payment.aggregate({ where: { status: "PAID", verifiedAt: { not: null, gte: monthStart } }, _sum: { amountKobo: true }, _count: { _all: true } }),
    db.payment.aggregate({ where: { status: "REFUNDED", ...verified }, _sum: { amountKobo: true }, _count: { _all: true } }),
    db.payment.count({ where: { status: "PENDING" } }),
    db.payment.count({ where: { status: "FAILED" } }),
    db.payment.count({ where: { status: "ABANDONED" } }),
    db.lead.count(),
    db.lead.count({ where: { stage: "NEW" } }),
    db.lead.count({ where: { stage: "QUALIFIED" } }),
    db.lead.count({ where: { stage: "CONVERTED" } }),
    db.lead.count({ where: { stage: "LOST" } }),
    db.payment.findMany({ where: { status: { in: ["PAID", "REFUNDED"] }, verifiedAt: { not: null } }, orderBy: { verifiedAt: "desc" }, take: 10, select: { id: true, amountKobo: true, currency: true, provider: true, status: true, verifiedAt: true, course: { select: { title: true } } } }),
  ]);
  const retainedKobo = paid._sum.amountKobo ?? 0;
  const refundedKobo = refunded._sum.amountKobo ?? 0;
  const grossVerifiedKobo = retainedKobo + refundedKobo;
  const conversion = totalLeads ? Math.round((converted / totalLeads) * 100) : 0;
  return <section><div className="admin-header"><div><p className="section-index mb-0">Commercial intelligence</p><h2 className="display-md">Revenue and enquiry report</h2><p className="small muted">Verified payment records and lead-pipeline counts. Complimentary enrolments are not counted as revenue.</p></div></div>
    <h3>Verified payments</h3><div className="detail-grid mt-2">
      <div className="card"><p className="briefing-value">{naira(grossVerifiedKobo)}</p><p className="briefing-label">Gross verified value · paid plus refunded</p></div>
      <div className="card"><p className="briefing-value">{naira(monthPaid._sum.amountKobo ?? 0)}</p><p className="briefing-label">Verified and retained this month</p></div>
      <div className="card"><p className="briefing-value">{naira(retainedKobo)}</p><p className="briefing-label">Retained value · currently PAID</p></div>
      <div className="card"><p className="briefing-value">{paid._count._all}</p><p className="briefing-label">Verified paid transactions</p></div>
      <div className="card"><p className="briefing-value">{pending}</p><p className="briefing-label">Pending transactions</p></div>
      <div className="card"><p className="briefing-value">{failed}</p><p className="briefing-label">Failed transactions</p></div>
      <div className="card"><p className="briefing-value">{abandoned}</p><p className="briefing-label">Abandoned transactions</p></div>
      <div className="card"><p className="briefing-value">{refunded._count._all} · {naira(refundedKobo)}</p><p className="briefing-label">Verified transactions marked refunded</p></div>
    </div>
    <h3 className="mt-3">Lead funnel</h3><div className="detail-grid mt-2">
      <div className="card"><p className="briefing-value">{totalLeads}</p><p className="briefing-label">Total leads</p></div>
      <div className="card"><p className="briefing-value">{newLeads}</p><p className="briefing-label">New</p></div>
      <div className="card"><p className="briefing-value">{qualified}</p><p className="briefing-label">Qualified</p></div>
      <div className="card"><p className="briefing-value">{converted}</p><p className="briefing-label">Converted</p></div>
      <div className="card"><p className="briefing-value">{lost}</p><p className="briefing-label">Lost</p></div>
      <div className="card"><p className="briefing-value">{conversion}%</p><p className="briefing-label">Lead conversion rate</p></div>
    </div>
    <h3 className="mt-3">Latest verified payment outcomes</h3>{recentPayments.length ? <div className="table-wrap"><table><thead><tr><th>Verified</th><th>Programme</th><th>Provider</th><th>Status</th><th>Original amount</th></tr></thead><tbody>{recentPayments.map(payment => <tr key={payment.id}><td>{payment.verifiedAt ? payment.verifiedAt.toLocaleDateString("en-NG") : "—"}</td><td>{payment.course.title}</td><td>{payment.provider}</td><td>{payment.status}</td><td>{naira(payment.amountKobo)}</td></tr>)}</tbody></table></div> : <p className="muted">No verified online payments have been recorded yet.</p>}
    <p className="small muted mt-2">Refund accounting limitation: the current production Payment schema stores a REFUNDED status but no partial-refund amount, refund reference or refund settlement timestamp. This report therefore treats a verified REFUNDED record&apos;s full original amount as refunded and excludes it from retained value. Confirm actual refund amounts and settlement in Flutterwave before accounting or payout decisions. A separate provider settlement reconciliation remains necessary.</p>
    <p className="small muted mt-2">Report values are calculated from production database records at request time. Pending, failed and abandoned transactions are not revenue. Complimentary enrolments are excluded.</p>
  </section>;
}
