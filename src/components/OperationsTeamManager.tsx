"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/client-api";

type Member = { id: string; email: string; displayName: string | null; role: string };
export function OperationsTeamManager({ initialMembers }: { initialMembers: Member[] }) {
  const [members,setMembers] = useState(initialMembers);
  const [email,setEmail] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const router = useRouter();
  async function setRole(targetEmail:string,role:"OPERATIONS"|"LEARNER") {
    setBusy(true);setError("");
    try {
      const result=await apiFetch<{member:Member}>("/api/admin/team",{body:{email:targetEmail,role}});
      setMembers(current=>role==="OPERATIONS" ? [...current.filter(m=>m.id!==result.member.id),result.member] : current.filter(m=>m.id!==result.member.id));
      setEmail("");router.refresh();
    } catch(e) {setError(e instanceof Error?e.message:"Could not update access.");} finally {setBusy(false);}
  }
  return <div className="stack">
    <section className="card"><p className="section-index mb-0">Least privilege</p><h3 className="mt-0">Grant operations access</h3><p className="small muted">The person must first register a learner account with this exact email. Granting this role changes that account into a team account. It does not grant teaching, grading, payment administration, manual enrolment, or user-administration permissions.</p>
      <form className="btn-row" onSubmit={e=>{e.preventDefault();void setRole(email,"OPERATIONS");}}><input className="input" type="email" required placeholder="Jessica's registered email" value={email} onChange={e=>setEmail(e.target.value)}/><button className="btn" disabled={busy}>{busy?"Saving…":"Grant operations access"}</button></form>
      {error?<p className="form-error" role="alert">{error}</p>:null}
    </section>
    <section><h3>Authorised team members</h3>{members.length===0?<p className="muted">No operations team members assigned yet.</p>:<div className="table-wrap"><table className="data-table"><thead><tr><th>Person</th><th>Access</th><th></th></tr></thead><tbody>{members.map(m=><tr key={m.id}><td><strong>{m.displayName||m.email}</strong><div className="sub">{m.email}</div></td><td>{m.role}</td><td>{m.role==="OPERATIONS"?<button className="btn btn-ghost btn-small" disabled={busy} onClick={()=>void setRole(m.email,"LEARNER")}>Revoke operations</button>:<span className="tiny muted">Full administrator</span>}</td></tr>)}</tbody></table></div>}</section>
  </div>;
}
