import { listAuditEvents } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Audit trail" };

export default async function AdminAuditPage() {
  await requireAdminPage();
  const events = await listAuditEvents();

  return (
    <section aria-labelledby="audit-heading">
      <div className="admin-header">
        <div>
          <p className="section-index mb-0">Accountability</p>
          <h2 className="display-md" id="audit-heading">
            Audit trail
          </h2>
        </div>
        <p className="small muted mb-0">
          {events.length} most recent event{events.length === 1 ? "" : "s"}.
        </p>
      </div>
      <p className="small muted">
        Administrative grants, suspensions, and assignment reviews are written in the same database
        transaction as the change they describe. Learner registrations and submissions are also
        recorded.
      </p>
      {events.length === 0 ? (
        <div className="empty-state">
          <h3>No audit events yet.</h3>
          <p className="muted mb-0">Events will appear here as learners register and faculty act.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Event</th>
                <th>Actor</th>
                <th>Learner</th>
                <th>Entity</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td className="sub">
                    <time dateTime={event.createdAt.toISOString()}>
                      {formatDateTime(event.createdAt)}
                    </time>
                  </td>
                  <td>
                    <strong>{event.eventType}</strong>
                  </td>
                  <td className="sub">
                    {event.actorType}
                    {event.actorId ? ` · ${event.actorId.slice(0, 8)}` : ""}
                  </td>
                  <td className="sub">{event.user?.email ?? "—"}</td>
                  <td className="sub">
                    {event.entityType}
                    <div>{event.entityId.slice(0, 10)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
