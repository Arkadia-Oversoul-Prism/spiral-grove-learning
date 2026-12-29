"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/client-api";

type Activity = { id: string; type: string; body: string; createdAt: string | Date; actor: { displayName: string | null; email: string } };
type Lead = { id: string; name: string; email: string | null; phone: string | null; organization: string | null; source: string | null; stage: string; notes: string | null; nextFollowUpAt: string | Date | null; assignedTo?: { displayName: string | null; email: string } | null; activities: Activity[]; consents?: Consent[] };
type Member = { id: string; email: string; displayName: string | null };
type Consent = { purpose: "ENQUIRY_RESPONSE" | "MARKETING"; channel: "EMAIL" | "WHATSAPP"; grantedAt: string | Date; revokedAt: string | Date | null };
const stages = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"];

export function LeadPipeline({ initialLeads, members = [], canAssign = false, canClaim = false }: { initialLeads: Lead[]; members?: Member[]; canAssign?: boolean; canClaim?: boolean }) {
  const router = useRouter();
  const [leads,setLeads]=useState(initialLeads),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [form,setForm]=useState({name:"",email:"",phone:"",organization:"",source:"",notes:"",nextFollowUpAt:""}),[activityDrafts,setActivityDrafts]=useState<Record<string,string>>({});
  async function create(event:React.FormEvent){event.preventDefault();setBusy(true);setError("");try{const r=await apiFetch<{lead:Lead}>("/api/operations/leads",{body:{action:"create",...form,nextFollowUpAt:form.nextFollowUpAt||null}});setLeads(current=>[r.lead,...current]);setForm({name:"",email:"",phone:"",organization:"",source:"",notes:"",nextFollowUpAt:""});router.refresh();}catch(e){setError(e instanceof Error?e.message:"Could not save lead.");}finally{setBusy(false);}}
  async function claim(lead:Lead){await update(lead,{claim:true});}
  async function logActivity(lead:Lead) { const body=(activityDrafts[lead.id]||"").trim(); if(body.length<2)return; setBusy(true);setError(""); try { const r=await apiFetch<{lead:Lead}>("/api/operations/leads",{body:{action:"activity",id:lead.id,body,type:"CONTACT"}});setLeads(current=>current.map(item=>item.id===lead.id?r.lead:item));setActivityDrafts(current=>({...current,[lead.id]:""}));router.refresh(); } catch(e) {setError(e instanceof Error?e.message:"Could not record interaction.");} finally {setBusy(false);} }
  async function update(lead:Lead,patch:Record<string,unknown>){setBusy(true);setError("");try{const r=await apiFetch<{lead:Lead}>("/api/operations/leads",{body:{action:"update",id:lead.id,...patch}});setLeads(current=>current.map(item=>item.id===lead.id?r.lead:item));router.refresh();}catch(e){setError(e instanceof Error?e.message:"Could not update lead.");}finally{setBusy(false);}}
  return <div className="stack">
    <section className="card"><p className="section-index mb-0">New prospect</p><h3 className="mt-0">Add a lead</h3><form onSubmit={create} className="stack">
      <div className="detail-grid">
        <div className="field"><label htmlFor="lead-name">Name *</label><input className="input" id="lead-name" required minLength={2} maxLength={100} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <div className="field"><label htmlFor="lead-org">Organisation</label><input className="input" id="lead-org" maxLength={120} value={form.organization} onChange={e=>setForm({...form,organization:e.target.value})}/></div>
        <div className="field"><label htmlFor="lead-email">Email</label><input className="input" id="lead-email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
        <div className="field"><label htmlFor="lead-phone">Phone / WhatsApp</label><input className="input" id="lead-phone" maxLength={40} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
        <div className="field"><label htmlFor="lead-source">Source / referral</label><input className="input" id="lead-source" maxLength={80} placeholder="WhatsApp, referral, LinkedIn…" value={form.source} onChange={e=>setForm({...form,source:e.target.value})}/></div>
        <div className="field"><label htmlFor="lead-followup">Next follow-up</label><input className="input" id="lead-followup" type="datetime-local" value={form.nextFollowUpAt} onChange={e=>setForm({...form,nextFollowUpAt:e.target.value})}/></div>
      </div>
      <div className="field"><label htmlFor="lead-notes">Conversation notes</label><textarea className="input" id="lead-notes" rows={3} maxLength={4000} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
      <button className="btn" type="submit" disabled={busy}>{busy?"Saving…":"Add to pipeline"}</button>
    </form>{error?<p className="form-error" role="alert">{error}</p>:null}</section>
    <section><div className="admin-header"><div><p className="section-index mb-0">Commercial follow-through</p><h3 className="display-md">Lead pipeline</h3></div><p className="small muted">{leads.length} records</p></div>
      {leads.length===0?<div className="empty-state"><h3>No leads yet.</h3><p className="muted mb-0">Add the first enquiry above. Follow-ups and stage changes will be audited.</p></div>:<div className="stack">{leads.map(lead=><article className="card" key={lead.id}>
        <div className="admin-header"><div><strong>{lead.name}</strong><div className="sub">{[lead.organization,lead.email,lead.phone].filter(Boolean).join(" · ")}</div><div className="tiny muted">Source: {lead.source||"Not recorded"}{lead.assignedTo?" · Assigned: "+(lead.assignedTo.displayName||lead.assignedTo.email):" · Unassigned"}</div></div><select className="input" aria-label={"Stage for "+lead.name} value={lead.stage} disabled={busy||(canClaim&&!lead.assignedTo)} onChange={e=>void update(lead,{stage:e.target.value})}>{stages.map(s=><option value={s} key={s}>{s.replace("_"," ")}</option>)}</select></div>
        {canClaim&&!lead.assignedTo?<div className="notice mt-1"><p className="small mb-1">Unassigned lead · awaiting an owner</p><button className="btn btn-small" type="button" disabled={busy} onClick={()=>void claim(lead)}>Claim lead</button></div>:null}
        {lead.consents?.some(item=>item.purpose==="ENQUIRY_RESPONSE"&&!item.revokedAt)?<p className="tiny muted">Preferred response: {lead.consents.find(item=>item.purpose==="ENQUIRY_RESPONSE"&&!item.revokedAt)?.channel==="WHATSAPP"?"WhatsApp":"Email"} · Marketing: {lead.consents.some(item=>item.purpose==="MARKETING"&&!item.revokedAt)?"Opted in":"Not opted in"}</p>:<p className="tiny muted">No recorded contact preference or marketing opt-in.</p>}
        {lead.notes?<p className="small">{lead.notes}</p>:null}
        <div className="admin-header"><span className="tiny muted">Follow-up: {lead.nextFollowUpAt?new Date(lead.nextFollowUpAt).toLocaleString():"Not scheduled"}</span><button className="btn btn-secondary btn-small" type="button" disabled={busy||(canClaim&&!lead.assignedTo)} onClick={()=>{const value=window.prompt("Follow-up date/time (YYYY-MM-DDTHH:mm); leave blank to clear:",lead.nextFollowUpAt?new Date(lead.nextFollowUpAt).toISOString().slice(0,16):"");if(value!==null)void update(lead,{nextFollowUpAt:value||null});}}>Set follow-up</button></div>
        {canAssign?<div className="field mt-1"><label htmlFor={"assign-"+lead.id}>Owner</label><select id={"assign-"+lead.id} className="input" value={members.find(m=>m.email===lead.assignedTo?.email)?.id||""} disabled={busy} onChange={e=>void update(lead,{assignedToId:e.target.value||null})}><option value="">Unassigned</option>{members.map(m=><option key={m.id} value={m.id}>{m.displayName||m.email}</option>)}</select></div>:null}
        <div className="field mt-2"><label htmlFor={"interaction-"+lead.id}>Log call, WhatsApp, email or meeting</label><div className="btn-row"><input className="input" id={"interaction-"+lead.id} maxLength={2000} placeholder="What happened and what was agreed?" value={activityDrafts[lead.id]||""} onChange={e=>setActivityDrafts(current=>({...current,[lead.id]:e.target.value}))}/><button className="btn btn-secondary btn-small" type="button" disabled={busy||(canClaim&&!lead.assignedTo)||(activityDrafts[lead.id]||"").trim().length<2} onClick={()=>void logActivity(lead)}>Log interaction</button></div></div>
        <details className="mt-2"><summary className="small">Activity history ({lead.activities.length})</summary><ol className="stack mt-1">{lead.activities.map(item=><li key={item.id} className="tiny"><strong>{item.type.replace("_"," ")}</strong> · {item.body}<div className="muted">{item.actor.displayName||item.actor.email} · {new Date(item.createdAt).toLocaleString()}</div></li>)}</ol></details>
      </article>)}</div>}
    </section>
  </div>;
}
