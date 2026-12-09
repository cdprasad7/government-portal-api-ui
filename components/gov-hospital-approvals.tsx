"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {Btn,Card,Callout,DataTable,Field,Select,Stat,Status,Icon} from "@/components/ui";
import {hospitalAPI,getHospitalName,type HospitalApplication} from "@/lib/gov-hospital";
import {formatDate,formatStatus,getField} from "@/lib/gov-emergency";
const initial = {search:"",district:"All Districts",status:"All Status"};
export function GovHospitalApprovals(){
 const [records,setRecords]=useState<HospitalApplication[]>([]);
 const [districts,setDistricts]=useState<Record<string,string>>({});
 const [draft,setDraft]=useState(initial), [filters,setFilters]=useState(initial);
 const [error,setError]=useState(""), [loading,setLoading]=useState(true), [key,setKey]=useState(0);
 const [updated,setUpdated]=useState("");
 useEffect(()=>{const c=new AbortController();let running=false;
 async function load(){if(running)return;running=true;try{const r=await hospitalAPI.applications(c.signal);if(c.signal.aborted)return;setRecords(r);setError("");setUpdated(new Date().toISOString());}catch(e){if(!c.signal.aborted){setRecords([]);setError(e instanceof Error?e.message:"Unable to load applications");}}finally{running=false;if(!c.signal.aborted)setLoading(false);}}
 void load();hospitalAPI.districts(c.signal).then(r=>{if(!c.signal.aborted)setDistricts(Object.fromEntries(r.map(d=>[d.id,getField(d,"name",d.id)])));}).catch(()=>{});
 const timer=window.setInterval(load,15000);return()=>{c.abort();window.clearInterval(timer);};},[key]);
 const district=(r:HospitalApplication)=>{const id=getField(r,"district_id");return districts[id]??id;};
 const status=(r:HospitalApplication)=>formatStatus(r.status??"Unknown");
 const rows=records.filter(r=>(filters.district===initial.district||district(r)===filters.district)&&(filters.status===initial.status||status(r)===filters.status)&&[r.id,getHospitalName(r),district(r),getField(r,"city")].join(" ").toLowerCase().includes(filters.search.trim().toLowerCase()));
 const count=(s:string[])=>records.filter(r=>s.includes(r.status??"")).length;
 const val=(n:number)=>loading||error?"—":n;
 return <><div className="row between" style={{marginBottom:16,flexWrap:"wrap",gap:12}}><span style={{color:error?"var(--emergency)":"var(--success)"}}>{error?"API Connection Error":loading?"Loading applications...":"● Live API Connected"}</span><small>Last updated: {updated?formatDate(updated):"Not available"}</small><Btn onClick={()=>setKey(k=>k+1)}>Refresh</Btn></div>
 {error&&<Callout tone="red" icon="warning">{error}</Callout>}
 <div className="g-stats" style={{marginBottom:16}}><Stat icon="records" value={val(records.length)} label="Total Applications" tone="teal"/><Stat icon="trip_history" value={val(count(["pending","pending_verification","under_review","submitted"]))} label="Pending Verification" tone="amber"/><Stat icon="success" value={val(count(["approved"]))} label="Approved Applications" tone="green"/><Stat icon="cancel" value={val(count(["rejected"]))} label="Rejected" tone="red"/></div>
 <div className="card g-filter"><Field label="Search Application"><div className="input-wrap"><span className="lead"><Icon name="search" size={17}/></span><input className="input" placeholder="Search Application..." value={draft.search} onChange={e=>setDraft(d=>({...d,search:e.target.value}))} onKeyDown={e=>{if(e.key==="Enter")setFilters(draft);}}/></div></Field><Select label="District" options={[initial.district,...Array.from(new Set([...Object.values(districts),...records.map(district)]))]} value={draft.district} onChange={e=>setDraft(d=>({...d,district:e.target.value}))}/><Select label="Status" options={[initial.status,...Array.from(new Set(["Pending","Approved","Rejected","Query",...records.map(status)]))]} value={draft.status} onChange={e=>setDraft(d=>({...d,status:e.target.value}))}/><div className="g-fbtn"><Btn variant="danger" icon="filter" onClick={()=>setFilters(draft)}>Apply Filters</Btn><Btn variant="outline" icon="refresh" onClick={()=>{setDraft(initial);setFilters(initial);}}>Reset</Btn></div></div>
 <Card><div className="row between g-tt"><b>Total Records: <span style={{color:"var(--emergency)"}}>{val(rows.length)}</span></b></div><DataTable pageSize={10} head={["Application ID","Hospital","Location","Beds","Submitted","Status","Actions"]} rows={rows.map(r=>[r.id,getHospitalName(r),[getField(r,"city",""),district(r)].filter(Boolean).join(", "),getField(r,"total_beds","N/A"),formatDate(r.created_at),<Status key="status" v={status(r)}/>,<span className="g-act" key="view"><Link href={`/hospital-registration?id=${encodeURIComponent(r.id)}`} aria-label="View application" title="View application"><Icon name="eye" size={17}/></Link></span>])}/>{!loading&&!error&&!rows.length&&<p style={{padding:20,textAlign:"center"}}> {records.length?"No applications match the filters.":"No hospital applications found."}</p>}<small>Queried applications: {val(count(["query"]))}. Counts reflect records returned by the API.</small></Card></>;
}
