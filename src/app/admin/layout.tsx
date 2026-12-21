import Link from "next/link";
import { AdminTabs } from "@/components/AdminTabs";
import { requireAdminPage } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <main className="shell">
      <header className="faculty-header">
        <div className="admin-header">
          <div>
            <p className="kicker">Faculty workspace · Administration</p>
            <h1>Teaching and assessment</h1>
            <p className="faculty-meta">
              Signed in as <strong>{admin.email}</strong>
              <span>·</span>
              <span>Authorised administrator</span>
            </p>
          </div>
          <Link className="btn btn-secondary btn-small" href="/dashboard">
            Learner view
          </Link>
        </div>
        <AdminTabs />
      </header>
      {children}
    </main>
  );
}
