"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Btn, Icon } from "./ui";
import { BRAND } from "@/lib/brand";

export type Dialog = {
  icon: string; tone?: "red" | "green" | "blue"; title: string; text?: ReactNode; body?: ReactNode;
  confirm?: string; run?: () => void | Promise<void>; cancel?: string;
};
const C = createContext<(d: Dialog) => void>(() => {});
/** Opens a confirmation or result dialog. If `run` fails, its message is shown and the dialog stays open. */
export const useDialog = () => useContext(C);

export function GovPopupProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  /* Leaves a follow-up dialog open if `run` opened one. */
  const close = useCallback(() => setDialog((now) => (now === dialog ? null : now)), [dialog]);
  return <C.Provider value={setDialog}>{children}{dialog && <DialogView key={dialog.title} d={dialog} close={close} />}</C.Provider>;
}

const TONE = { red: ["var(--emergency)", "var(--danger-bg)"], green: ["var(--success)", "var(--success-bg)"], blue: ["var(--info)", "var(--info-bg)"] };

function DialogView({ d, close }: { d: Dialog; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { ref.current?.focus(); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) close(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [busy, close]);
  const go = async () => {
    setBusy(true); setErr("");
    try { await d.run?.(); close(); } catch (e) { setErr(e instanceof Error ? e.message : "Something went wrong"); setBusy(false); }
  };
  const [color, bg] = TONE[d.tone ?? "green"];
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && close()}>
      <div ref={ref} className="modal w-sm" role="dialog" aria-modal="true" aria-label={d.title} tabIndex={-1}>
        <button type="button" className="iconbtn x" aria-label="Close dialog" disabled={busy} onClick={close}><Icon name="close" size={16} /></button>
        <div className="gp-brand"><img src={BRAND.logo} alt="" width={40} height={40} /><span><b>{BRAND.name}</b><small>Government Portal</small></span></div>
        <div className="hero-ico" style={{ background: bg }}><Icon name={d.icon} size={34} color={color} /></div>
        <h2>{d.title}</h2>
        {d.text && <p className="sub">{d.text}</p>}
        {d.body}
        {err && <p role="alert" className="form-err mt" style={{ textAlign: "center" }}>{err}</p>}
        <div className="acts">
          {d.cancel && <Btn variant="outline" disabled={busy} onClick={close}>{d.cancel}</Btn>}
          <Btn variant="danger" disabled={busy} onClick={go}>{busy ? "Please wait…" : d.confirm ?? "Continue"}</Btn>
        </div>
      </div>
    </div>
  );
}
