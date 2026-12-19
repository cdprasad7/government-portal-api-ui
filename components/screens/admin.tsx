"use client";
import { useState } from "react";
import { Badge, Btn, Callout, Card, Status } from "../ui";
import { Details, Empty, GovForm, Loaded, Records, Split, Stats, statusCol, type FormValues } from "../gov-bits";
import { LanguageSelect } from "../i18n";
import { useDialog } from "../gov-popups";
import { useSession } from "../gov-session";
import { useTheme } from "../theme";
import { call, count, gov, label, names, seg, shortId, soft, staffName, text, useLoad, when, type Config, type District, type Log, type Staff } from "@/lib/gov-data";

/* ---------- staff ---------- */
const loadStaff = async () => { const [rows, districts] = await Promise.all([gov.staff(), soft(gov.districts())]); return { rows, districts, district: names(districts, (x) => x.name) }; };
const state = (s: Staff) => s.data.active === false || s.status === "inactive" ? "Inactive" : "Active";

export function GovernmentAdmin() {
  const q = useLoad(loadStaff);
  return <Loaded q={q}>{({ rows, districts }) => (
    <>
      <Stats items={[["care_team", rows.length, "Accounts", "teal"], ["security", rows.filter((s) => String(s.data.role).startsWith("government_")).length, "Government Accounts", "blue"], ["location", districts.length, "Districts", "green"]]} />
      <div className="grid g2">
        <Card title="Accounts by Role" icon="security"><Split rows={count(rows, (s) => label(s.data.role))} small="Accounts" /></Card>
        <Card title="Accounts by Department" icon="care_team"><Split rows={count(rows, (s) => s.data.department_name || "Not recorded")} small="Accounts" /></Card>
      </div>
      <div className="mt"><Records title="Districts" icon="location" name="Districts" rows={districts} cols={[{ h: "District", f: (d) => text(d.data.name) }, { h: "State", f: (d) => text(d.data.state_name), filter: true }, { h: "Zone", f: (d) => text(d.data.zone), filter: true }, statusCol((d: District) => label(d.status))]} /></div>
    </>
  )}</Loaded>;
}
export function StaffList() {
  const q = useLoad(loadStaff);
  return <Loaded q={q}>{({ rows, district }) => {
    const off = rows.filter((s) => state(s) === "Inactive").length;
    return (
      <>
        <Stats items={[["care_team", rows.length, "Total Accounts", "teal"], ["success", rows.length - off, "Active", "green"], ["cancel", off, "Inactive", "red"]]} />
        <Records name="Staff" rows={rows} cols={[{ h: "Name", f: (s) => text(staffName(s.data)) }, { h: "Username", f: (s) => text(s.data.username) }, { h: "Role", f: (s) => label(s.data.role), filter: true }, { h: "Department", f: (s) => text(s.data.department_name), filter: true }, { h: "District", f: (s) => district(s.data.district_id), filter: true }, { h: "Email", f: (s) => text(s.data.email) }, { h: "Mobile", f: (s) => text(s.data.mobile) }, statusCol(state)]} />
      </>
    );
  }}</Loaded>;
}
export function AddStaff() {
  const dialog = useDialog(); const q = useLoad(() => gov.districts());
  const save = async (v: FormValues) => {
    if (v.role !== "government_admin" && !v.district_id) throw new Error("Choose a district for this role.");
    const r = await call<{ user: Staff; temporary_password: string }>("government/staff", "POST", v);
    dialog({ icon: "care_team", title: "Account created", confirm: "Done", text: <>Give <b>{staffName(r.user.data)}</b> this temporary password. It will not be shown again.</>, body: <p className="gp-chip" style={{ userSelect: "all", overflowWrap: "anywhere" }}>{r.temporary_password}</p> });
  };
  return <Loaded q={q}>{(districts) => <GovForm submit="Add Staff" onSave={save} sections={[
    { title: "Person", icon: "patient", fields: [{ n: "full_name", l: "Full name", req: true }, { n: "email", l: "Official email", t: "email", req: true }, { n: "mobile", l: "Mobile number", t: "tel", req: true, ph: "+91" }, { n: "employee_id", l: "Employee ID" }] },
    { title: "Account", icon: "security", fields: [
      { n: "username", l: "Username", req: true, help: "Use the email address if this person should be able to reset their password by email." },
      { n: "role", l: "Role", t: "select", req: true, o: ["government_officer", "government_admin", "operator_108", "supervisor_108"].map((x) => [x, label(x)]) },
      { n: "district_id", l: "District", t: "select", o: districts.map((d) => [d.id, d.data.name ?? d.id]), help: "Officers and 108 staff see only their own district." },
      { n: "department_name", l: "Department" }, { n: "designation", l: "Designation" }] },
  ]} />}</Loaded>;
}

/* ---------- roles ---------- */
const value = (v: unknown) => Array.isArray(v) ? v.map(label).join(", ") : v && typeof v === "object" ? JSON.stringify(v) : label(v);
const permissions = (p: unknown): string[] => Array.isArray(p) ? p.map(label) : p && typeof p === "object" ? Object.entries(p).filter(([, v]) => v !== false && v != null).map(([k, v]) => v === true ? label(k) : `${label(k)}: ${value(v)}`) : [];
export function Roles() {
  const q = useLoad(() => gov.roles());
  return <Loaded q={q}>{(roles) => (
    <Card title="Roles" icon="security">{roles.length
      ? <ul className="g-roles">{roles.map((r) => { const p = permissions(r.data.permissions_json); return <li key={r.id}><b>{label(r.data.role_name)}</b><span>{p.length ? p.map((x) => <Badge key={x} tone="teal">{x}</Badge>) : <span className="muted">No permissions recorded</span>}</span></li>; })}</ul>
      : <Empty icon="security">No roles have been set up on the server.</Empty>}</Card>
  )}</Loaded>;
}

/* ---------- own account ---------- */
export function Profile() {
  const { me, reloadMe } = useSession(); const dialog = useDialog(); const { theme, setTheme } = useTheme();
  const districts = useLoad(() => soft(gov.districts()));
  if (!me) return <div className="g-loading" role="status"><span className="sr">Loading data…</span><i /><i /></div>;
  const saveProfile = async (v: FormValues) => {
    const changes = Object.fromEntries((["full_name", "email", "mobile"] as const).filter((k) => v[k] && v[k] !== me[k]).map((k) => [k, v[k]]));
    if (!Object.keys(changes).length) throw new Error("Nothing has changed.");
    await call("me", "PATCH", changes); await reloadMe();
    dialog({ icon: "success", title: "Profile saved", confirm: "Done" });
  };
  const savePassword = async (v: FormValues) => {
    if (String(v.new_password).length < 12) throw new Error("The new password must have at least 12 characters.");
    if (v.new_password !== v.again) throw new Error("The new passwords do not match.");
    await call("auth/password/change", "POST", { current_password: v.current_password, new_password: v.new_password });
    dialog({ icon: "success", title: "Password changed", text: "You have been signed out everywhere. Sign in with the new password.", confirm: "Sign in", run: () => window.location.assign("/login") });
  };
  return (
    <>
      <Details title="Account" icon="security" items={[["Username", me.username], ["Role", label(me.role)], ["District", me.district_id ? names(districts.data ?? [], (d) => d.name)(me.district_id) : "All districts"]]} />
      <GovForm key={`${me.full_name}|${me.email}|${me.mobile}`} submit="Save Profile" resetOnSave={false} onSave={saveProfile} sections={[{ title: "Contact Details", icon: "patient", fields: [{ n: "full_name", l: "Full name", def: me.full_name, auto: "name" }, { n: "email", l: "Email", t: "email", def: me.email, auto: "email" }, { n: "mobile", l: "Mobile number", t: "tel", def: me.mobile, auto: "tel" }] }]} />
      <GovForm submit="Change Password" onSave={savePassword} sections={[{ title: "Password", icon: "password", fields: [{ n: "current_password", l: "Current password", t: "password", req: true, auto: "current-password", wide: true }, { n: "new_password", l: "New password", t: "password", req: true, auto: "new-password", help: "At least 12 characters" }, { n: "again", l: "New password again", t: "password", req: true, auto: "new-password" }] }]} />
      <Card title="Appearance and Language" icon="settings" className="mt"><div className="row between"><label className="g-theme">Appearance<select className="select" value={theme} onChange={(e) => setTheme(e.target.value as typeof theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><LanguageSelect /></div></Card>
    </>
  );
}

/* ---------- system settings ---------- */
export function SystemSettings() {
  const q = useLoad(() => gov.config());
  return <Loaded q={q}>{(rows) => rows.length
    ? <div className="grid g2">{rows.map((c) => <Setting key={c.id} c={c} reload={q.reload} />)}</div>
    : <Card><Empty icon="settings">No system settings have been stored on the server.</Empty></Card>}</Loaded>;
}
/* Simple values can be edited, but only where the server stores the record under its key: the update
   address uses the key, so any other record would be duplicated instead of changed. */
function Setting({ c, reload }: { c: Config; reload: () => Promise<void> }) {
  const { isAdmin } = useSession();
  const json = c.data.config_json;
  const start = (json && typeof json === "object" && !Array.isArray(json) ? json : {}) as Record<string, unknown>;
  const [v, setV] = useState(start); const [msg, setMsg] = useState<["red" | "green", string] | null>(null); const [busy, setBusy] = useState(false);
  const edit = isAdmin && c.id === c.data.config_key;
  const save = async () => {
    setBusy(true); setMsg(null);
    try { await call(`system-config/${seg(c.id)}`, "PATCH", { config_json: v }); await reload(); setMsg(["green", "Saved."]); } catch (e) { setMsg(["red", e instanceof Error ? e.message : "Could not save"]); }
    setBusy(false);
  };
  const field = (k: string, x: unknown) => {
    const p = { id: `${c.id}-${k}`, disabled: !edit };
    if (typeof x === "boolean") return <select {...p} className="select" value={String(x)} onChange={(e) => setV({ ...v, [k]: e.target.value === "true" })}><option value="true">On</option><option value="false">Off</option></select>;
    if (typeof x === "number") return <input {...p} className="input" style={{ paddingLeft: 14 }} type="number" step="any" value={x} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} />;
    if (typeof x === "string") return <input {...p} className="input" style={{ paddingLeft: 14 }} value={x} onChange={(e) => setV({ ...v, [k]: e.target.value })} />;
    return <input {...p} className="input" style={{ paddingLeft: 14 }} disabled value={value(x)} />;
  };
  return (
    <Card title={label(c.data.config_key)} icon="settings" action={<Badge tone="blue">{label(c.data.config_type)}</Badge>}>
      <div className="col" style={{ gap: 14 }}>{Object.entries(v).map(([k, x]) => <div key={k} className="field"><label htmlFor={`${c.id}-${k}`}>{label(k)}</label>{field(k, x)}</div>)}</div>
      {!Object.keys(v).length && <p className="muted">No values stored.</p>}
      {msg && <div className="mt"><Callout tone={msg[0]}>{msg[1]}</Callout></div>}
      <div className="row between mt"><span className="small muted">Updated {when(c.updated_at)}</span>{edit && <Btn size="sm" variant="danger" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</Btn>}</div>
    </Card>
  );
}

/* ---------- logs ---------- */
function Logs({ load, name }: { load: () => Promise<Log[]>; name: string }) {
  const { me } = useSession();
  const q = useLoad(async () => { const [rows, staff] = await Promise.all([load(), soft(gov.staff())]); return { rows: rows.map((r) => ({ ...r, id: String(r.id) })), person: names(staff, staffName) }; });
  return <Loaded q={q}>{({ rows, person }) => <Records name={name} rows={rows} cols={[
    { h: "Time", f: (r) => when(r.at) }, { h: "User", f: (r) => !r.actor_id ? "System" : r.actor_id === me?.id ? `${me.full_name || me.username} (you)` : person(r.actor_id) },
    { h: "Action", f: (r) => label(r.action), filter: true }, { h: "Record Type", f: (r) => label(r.kind), filter: true }, { h: "Record", f: (r) => shortId(r.record_id) }, statusCol((r: Log) => label(r.outcome), "Result")]} />}</Loaded>;
}
export const AuditLogs = () => <Logs load={gov.auditLogs} name="Audit logs" />;
export const AccessLogs = () => <Logs load={gov.accessLogs} name="Access logs" />;
