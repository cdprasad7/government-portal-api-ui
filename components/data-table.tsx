"use client";
import { isValidElement, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PageArt } from "./art";
import { useLang } from "./i18n";

/* Plain text of a cell (used for search + export). Understands the Status / Ward / Bar helpers. */
function nodeText(n: ReactNode): string {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(nodeText).filter(Boolean).join(" ");
  if (isValidElement(n)) {
    const p = (n.props ?? {}) as Record<string, unknown>;
    if (n.type === "br") return " ";
    if (typeof p.v === "string") return p.v;
    if (typeof p.code === "string") return p.code;
    if (typeof p.pct === "number") return `${p.pct}%`;
    if (p.children != null) return nodeText(p.children as ReactNode);
  }
  return "";
}
const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const isActionCol = (h: string) => h.trim() === "" || /^actions?$/i.test(h.trim());

function pageList(cur: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const s = new Set([1, total, cur, cur - 1, cur + 1]);
  const out: (number | "…")[] = []; let prev = 0;
  [...s].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b).forEach((n) => { if (n - prev > 1) out.push("…"); out.push(n); prev = n; });
  return out;
}

function download(blob: Blob, name: string) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function DataTable({ head, rows, title, compact, pageSize = 10 }: { head: string[]; rows: ReactNode[][]; title?: string; compact?: boolean; pageSize?: number }) {
  const { tr } = useLang();
  const path = usePathname();
  const [q, setQ] = useState(""); const [size, setSize] = useState(pageSize); const [page, setPage] = useState(1); const [busy, setBusy] = useState("");

  const cols = useMemo(() => head.map((h, i) => i).filter((i) => !isActionCol(head[i])), [head]);
  const text = useMemo(() => rows.map((r) => r.map((c) => clean(nodeText(c)))), [rows]);
  const idx = useMemo(() => {
    const k = q.trim().toLowerCase();
    return rows.map((_, i) => i).filter((i) => !k || text[i].join(" ").toLowerCase().includes(k));
  }, [rows, text, q]);

  const pages = Math.max(1, Math.ceil(idx.length / size));
  useEffect(() => { setPage(1); }, [q, size, rows.length]);
  const cur = Math.min(page, pages);
  const shown = compact ? idx : idx.slice((cur - 1) * size, cur * size);

  const fileBase = (title ?? (path.split("/").filter(Boolean).join("-") || "aambu-table")).replace(/[^\w-]+/g, "-").toLowerCase() + "-" + new Date().toISOString().slice(0, 10);
  const exHead = cols.map((i) => head[i]);
  const exBody = () => idx.map((i) => cols.map((c) => text[i][c] ?? ""));

  const exportAs = async (kind: "csv" | "xlsx" | "pdf") => {
    setBusy(kind);
    try {
      const body = exBody();
      if (kind === "csv") {
        const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
        const csv = [exHead, ...body].map((r) => r.map(esc).join(",")).join("\r\n");
        download(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }), fileBase + ".csv");
      } else if (kind === "xlsx") {
        const XLSX = await import("xlsx");
        const ws = XLSX.utils.aoa_to_sheet([exHead, ...body]);
        ws["!cols"] = exHead.map((h, c) => ({ wch: Math.min(40, Math.max(h.length, ...body.map((r) => r[c].length)) + 2) }));
        const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Data");
        XLSX.writeFile(wb, fileBase + ".xlsx");
      } else {
        const { jsPDF } = await import("jspdf");
        const autoTable = (await import("jspdf-autotable")).default;
        const doc = new jsPDF({ orientation: exHead.length > 5 ? "landscape" : "portrait", unit: "pt", format: "a4" });
        doc.setFontSize(14); doc.setTextColor(1, 126, 126); doc.text("AAMBU Government Portal", 40, 36);
        doc.setFontSize(10); doc.setTextColor(90, 110, 120);
        doc.text(`${(title ?? path.split("/").filter(Boolean).join(" / ")) || "Table"}  ·  ${new Date().toLocaleString("en-IN")}`, 40, 52);
        autoTable(doc, { head: [exHead], body, startY: 66, styles: { fontSize: 8, cellPadding: 4 }, headStyles: { fillColor: [1, 126, 126] }, alternateRowStyles: { fillColor: [241, 247, 246] }, margin: { left: 40, right: 40 },
          didDrawPage: () => { doc.setFontSize(8); doc.text("aambu.in", 40, doc.internal.pageSize.getHeight() - 16); } });
        doc.save(fileBase + ".pdf");
      }
    } finally { setBusy(""); }
  };

  const from = idx.length ? (cur - 1) * size + 1 : 0; const to = Math.min(cur * size, idx.length);
  return (
    <div className="dt">
      {!compact && (
        <div className="dt-bar">
          <div className="dt-search"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("Search in table…")} aria-label={tr("Search in table…")} /></div>
          <div className="dt-export" role="group" aria-label={tr("Export")}>
            <span className="dt-lbl">{tr("Export")}</span>
            {([["csv", "CSV"], ["xlsx", "Excel"], ["pdf", "PDF"]] as const).map(([k, l]) => (
              <button key={k} type="button" className="dt-btn" disabled={!!busy || !idx.length} onClick={() => exportAs(k)} aria-label={`${tr("Export")} ${l}`}>{busy === k ? "…" : l}</button>
            ))}
          </div>
        </div>
      )}
      <div className="tablewrap"><table><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{shown.length ? shown.map((i) => <tr key={i}>{rows[i].map((c, j) => <td key={j}>{c}</td>)}</tr>)
          : <tr><td colSpan={head.length} className="dt-empty"><PageArt icon="records" />{tr("No matching records")}</td></tr>}</tbody></table></div>
      {!compact && (
        <div className="dt-foot">
          <span>{tr("Showing")} {from}–{to} {tr("of")} {idx.length}{idx.length !== rows.length ? ` (${rows.length})` : ""}</span>
          <div className="dt-pg">
            <label className="dt-size">{tr("Rows")} <select value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label={tr("Rows")}>{[5, 10, 25, 50, 100].map((n) => <option key={n}>{n}</option>)}</select></label>
            {pages > 1 && <nav aria-label="Pagination">
              <button type="button" disabled={cur === 1} onClick={() => setPage(cur - 1)} aria-label={tr("Previous")}>‹</button>
              {pageList(cur, pages).map((p, i) => p === "…" ? <span key={"e" + i} className="dt-gap">…</span> : <button key={p} type="button" className={p === cur ? "on" : ""} aria-current={p === cur ? "page" : undefined} onClick={() => setPage(p)}>{p}</button>)}
              <button type="button" disabled={cur === pages} onClick={() => setPage(cur + 1)} aria-label={tr("Next")}>›</button>
            </nav>}
          </div>
        </div>
      )}
    </div>
  );
}
