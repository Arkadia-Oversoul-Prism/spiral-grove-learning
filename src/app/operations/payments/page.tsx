import { requireOperationsPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime, formatNaira } from "@/lib/format";

export const metadata = { title: "Payments and access" };

export default async function OperationsPaymentsPage() {
  await requireOperationsPage();
  const [paid,pending,failed,records] = await Promise.all([
    db.payment.count({ where: { status: "PAID" } }),
    db.payment.count({ where: { status: "PENDING" } }),
    db.payment.count({ where: { status: { in: ["FAILED","ABANDONED"] } } }),
    db.payment.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: {
      id: true, provider: true, providerReference: true, amountKobo: true, currency: true, status: true, createdAt: true, verifiedAt: true,
      user: { select: { displayName: true, email: true } },
      course: { select: { title: true } },
      enrollment: { select: { status: true, expiresAt: true } },
    } }),
  ]);
  return <section>
    <div className="admin-header"><div><p className="section-index mb-0">Customer payment support</p><h2 className="display-md">Payments and access</h2></div><p className="small muted">Read-only · Latest 100 transactions</p></div>
    <div className="detail-grid mt-2">
      <div className="card"><p className="briefing-value">{paid}</p><p className="briefing-label">Verified payments</p></div>
      <div className="card"><p className="briefing-value">{pending}</p><p className="briefing-label">Awaiting verification</p></div>
      <div className="card"><p className="briefing-value">{failed}</p><p className="briefing-label">Failed / abandoned</p></div>
    </div>
    <p className="small muted mt-2">This workspace can inspect payment and enrolment status to help learners. It cannot verify transactions manually, issue refunds, change payment records, or grant/revoke course access.</p>
    {records.length===0?<div className="empty-state"><h3>No payment records yet.</h3><p className="muted">New checkout attempts will appear here.</p></div>:<div className="table-wrap mt-2"><table className="data-table"><thead><tr><th>Learner</th><th>Payment</th><th>Reference</th><th>Enrolment</th><th>Created</th></tr></thead><tbody>{records.map(p=><tr key={p.id}>
      <td><strong>{p.user.displayName||p.user.email}</strong><div className="sub">{p.user.email}</div><div className="tiny muted">{p.course.title}</div></td>
      <td><strong>{formatNaira(p.amountKobo/100)}</strong><div className="sub">{p.provider} · {p.status}</div>{p.verifiedAt?<div className="tiny muted">Verified {formatDateTime(p.verifiedAt)}</div>:null}</td>
      <td className="sub">{p.providerReference||"Not assigned"}</td>
      <td className="sub">{p.enrollment? p.enrollment.status+" · expires "+formatDateTime(p.enrollment.expiresAt):"Not activated"}</td>
      <td className="sub">{formatDateTime(p.createdAt)}</td>
    </tr>)}</tbody></table></div>}
  </section>;
}
