"use client";
import { useState } from "react";
import { emojiFor } from "@/lib/mock";
export function Img({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [bad, setBad] = useState(false);
  if (bad || !src) return <div role="img" aria-label={alt} className={`grid place-items-center bg-mint text-4xl ${className}`}>{emojiFor(alt)}</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`object-cover ${className}`} onError={() => setBad(true)} />;
}
export const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <section className={`fade-up rounded-xl bg-surface p-5 shadow-sm ring-1 ring-black/5 ${className}`}>{children}</section>;
const tones = ["bg-emerald-100 text-emerald-700", "bg-orange-100 text-orange-700", "bg-sky-100 text-sky-700", "bg-violet-100 text-violet-700", "bg-rose-100 text-rose-700"];
export const Stat = ({ label, value, note, icon }: { label: string; value: string; note?: string; icon?: React.ReactNode }) => <Card className="lift flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-leaf text-white">{icon}</span><div className="min-w-0">{value === "…" ? <span className="block h-7 w-16 animate-pulse rounded bg-mint" /> : <p className="font-head text-2xl font-bold leading-tight">{value}</p>}<p className="text-sm text-ink/70">{label}</p>{note && <p className="text-xs text-leaf">{note}</p>}</div></Card>;
const tone: Record<string, string> = { Pending: "bg-amber-100 text-amber-800", Shipped: "bg-sky-100 text-sky-800", Delivered: "bg-green-100 text-green-800", Rejected: "bg-red-100 text-red-800", Active: "bg-green-100 text-green-800", Suspended: "bg-zinc-200 text-zinc-700", "Out of stock": "bg-red-100 text-red-800", Paid: "bg-green-100 text-green-800", Unpaid: "bg-amber-100 text-amber-800", "Awaiting confirmation": "bg-sky-100 text-sky-800", Open: "bg-red-100 text-red-800", Resolved: "bg-green-100 text-green-800", Accepted: "bg-green-100 text-green-800" };
export const Badge = ({ s }: { s: string }) => <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone[s] ?? "bg-zinc-100"}`}>{s}</span>;
export function AreaChart({ data, label }: { data: number[]; label: string }) {
  const max = Math.max(...data), w = 400, h = 140, step = w / (data.length - 1);
  const pts = data.map((v, i) => `${i * step},${h - (v / max) * (h - 10)}`).join(" ");
  return <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="w-full"><polygon points={`0,${h} ${pts} ${w},${h}`} fill="#c8e3c5" /><polyline points={pts} fill="none" stroke="#1f7a3d" strokeWidth="2.5" /></svg>;
}
export function DataTable<T extends Record<string, string | number>>({ rows, cols, file, filterKey, empty = "Nothing here yet." }: { rows: T[]; cols: { key: string; label: string; render?: (r: T) => React.ReactNode }[]; file: string; filterKey?: keyof T & string; empty?: string }) {
  const [q, setQ] = useState(""); const [flt, setFlt] = useState(""); const [page, setPage] = useState(0);
  const opts = filterKey ? Array.from(new Set(rows.map(r => String(r[filterKey])))) : [];
  const list = rows.filter(r => (!flt || String(r[filterKey as string]) === flt) && Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / 5)), cur = Math.min(page, pages - 1), view = list.slice(cur * 5, cur * 5 + 5);
  function csv() {
    const dc = cols.filter(c => c.key !== "action"); const esc = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
    const text = [dc.map(c => esc(c.label)).join(","), ...list.map(r => dc.map(c => esc(r[c.key])).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = file; a.click();
  }
  const inp = "rounded-lg border border-black/10 px-3 py-1.5 text-sm";
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <input aria-label="Search table" placeholder="Search" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} className={inp} />
        {filterKey && <select aria-label="Filter" value={flt} onChange={e => { setFlt(e.target.value); setPage(0); }} className={inp}><option value="">All</option>{opts.map(o => <option key={o}>{o}</option>)}</select>}
        <button onClick={csv} className="ml-auto rounded-lg border border-leaf px-3 py-1.5 text-sm font-medium text-leaf hover:bg-mint">Export CSV</button>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-ink/60"><tr>{cols.map(c => <th key={c.key} className="py-2 pr-3">{c.label}</th>)}</tr></thead>
        <tbody>{view.map((r, i) => <tr key={i} className="border-t border-black/5">{cols.map(c => <td key={c.key} className="py-3 pr-3">{c.render ? c.render(r) : String(r[c.key])}</td>)}</tr>)}</tbody></table></div>
      {list.length === 0 && <p className="py-8 text-center text-ink/60">{empty}</p>}
      <div className="mt-3 flex items-center justify-between text-sm"><span>{list.length} result{list.length === 1 ? "" : "s"}</span><span className="flex items-center gap-2"><button disabled={cur === 0} onClick={() => setPage(cur - 1)} className="rounded border border-black/10 px-3 py-1 disabled:opacity-40">Previous</button>{cur + 1} / {pages}<button disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} className="rounded border border-black/10 px-3 py-1 disabled:opacity-40">Next</button></span></div>
    </div>
  );
}
