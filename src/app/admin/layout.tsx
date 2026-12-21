import { AdminTabs } from "@/components/AdminTabs";
import { requireAdminPage } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <main className="shell" style={{ padding: "22px 0 30px" }}>
      <div className="admin-header">
        <div>
          <div className="eyebrow">Administration</div>
          <h1 className="section-heading mt-0">Course operations</h1>
        </div>
        <p className="small muted mb-0">
          Signed in as <strong>{admin.email}</strong>
        </p>
      </div>
      <AdminTabs />
      {children}
    </main>
  );
}
