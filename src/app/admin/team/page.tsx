import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { OperationsTeamManager } from "@/components/OperationsTeamManager";

export const metadata = { title: "Team access" };
export default async function TeamAccessPage() {
  await requireAdminPage();
  const members = await db.user.findMany({ where: { role: { in: ["ADMIN", "OPERATIONS"] } }, select: { id: true, email: true, displayName: true, role: true }, orderBy: { createdAt: "asc" } });
  return <section><div className="admin-header"><div><p className="section-index mb-0">Access control</p><h2 className="display-md">Team permissions</h2></div></div><OperationsTeamManager initialMembers={members}/></section>;
}
