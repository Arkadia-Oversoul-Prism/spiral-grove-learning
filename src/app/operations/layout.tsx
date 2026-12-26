import Link from "next/link";
import { requireOperationsPage } from "@/lib/auth";

export default async function OperationsLayout({ children }: { children: React.ReactNode }) {
  const operator = await requireOperationsPage();
  return <main className="shell">
    <header className="faculty-header">
      <div className="admin-header"><div><p className="kicker">Spiral Grove · Commercial operations</p><h1>Enquiries and relationships</h1><p className="faculty-meta">Signed in as <strong>{operator.displayName ?? operator.email}</strong><span>·</span><span>Scoped operations access</span></p></div><Link className="btn btn-secondary btn-small" href="/dashboard">Learner view</Link></div>
      <nav className="faculty-nav" aria-label="Operations"><Link className="tab" href="/operations">Overview</Link><Link className="tab" href="/operations/leads">Lead pipeline</Link></nav>
    </header>
    {children}
  </main>;
}
