"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import Shell from "@/components/Shell";
import { Card, Img } from "@/components/ui";
import { useBuyPrefs } from "@/lib/buyprefs";
import { BuyPrefs, homePos, match, Prio } from "@/lib/match";
import { rs } from "@/lib/mock";
import { useStore } from "@/lib/store";
const inp = "mt-1 w-full rounded-lg border border-black/10 px-3 py-2";
const tomorrow = () => new Date(Date.now() + 864e5).toISOString().slice(0, 10);
const PRIOS: [Prio, string][] = [["balanced", "Balanced (price, distance, rating, stock)"], ["price", "Lowest price first"], ["distance", "Nearest farm first"], ["rating", "Highest rated first"], ["fresh", "Freshest harvest first"]];
export function getBank(farm: string) { try { const users = JSON.parse(localStorage.getItem("farmtrace_users") || "[]"); const u = users.find((x: any) => x.farm === farm || x.name === farm || x.username === farm); return { bank: u?.bank || "", branch: u?.branch || "", acc: u?.acc || u?.account || "" }; } catch { return { bank: "", branch: "", acc: "" }; } }export default function Request() {
  const s = useStore(); const r = useRouter(); const [prefs, setPrefs] = useBuyPrefs(); const [veg, setVeg] = useState(""); const [qty, setQty] = useState("10"); const [need, setNeed] = useState(tomorrow()); const [pay, setPay] = useState("Cash on Delivery"); const [alloc, setAlloc] = useState<Record<string, number>>({}); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const names = Array.from(new Set(s.products.map(p => p.name))).sort(); const want = +qty, used = Array.from(new Set(s.mine("retailer").filter(o => o.status === "Delivered").map(o => o.farm)));
  const run = (v: string, k: number, pr = prefs) => match(v, k, s.products, s.orders, pr, used, homePos()); const ms = veg ? run(veg, want) : [], tied = ms.filter(m => m.tied);
  const refill = (v: string, k: number, prefer = "", pr = prefs) => { const a: Record<string, number> = {}; let left = k; for (const x of [...run(v, k, pr)].sort((a1, b1) => +(b1.p.id === prefer) - +(a1.p.id === prefer))) { if (left <= 0) break; const t = Math.min(left, x.p.stock); a[x.p.id] = t; left -= t; } setAlloc(a); };
  const savePrefs = (p: BuyPrefs) => { setPrefs(p); if (veg) refill(veg, want, "", p); };
  const splitEqual = () => { const a: Record<string, number> = {}; let left = want; tied.forEach((m, i) => { const t = Math.min(m.p.stock, Math.ceil(left / (tied.length - i))); a[m.p.id] = t; left -= t; }); setAlloc(a); };
  useEffect(() => { if (!s.ready) return; const p = s.products.find(x => x.id === new URLSearchParams(location.search).get("pid")); if (p) { setVeg(p.name); refill(p.name, 10, p.id); } }, [s.ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const picked = ms.filter(m => (alloc[m.p.id] ?? 0) > 0), got = picked.reduce((t, m) => t + alloc[m.p.id], 0), total = picked.reduce((t, m) => t + alloc[m.p.id] * m.p.price, 0), photo = s.products.find(p => p.name === veg)?.photo ?? "";
  async function send(e: React.FormEvent) {
  e.preventDefault();
  if (!veg) return setErr("Select a vegetable.");
  if (!(want > 0)) return setErr("Enter a quantity greater than 0.");
  if (!need) return setErr("Choose the date you need it by.");
  if (got !== want) return setErr("Allocated" + got + "of" + want + "kg. Choose farmers so the total is exactly" + want + "kg.");
  setErr(""); setBusy(true);

  if (pay === "Card Payment") {
    const total = picked.reduce((sum, m) => sum + (m.p.price || 0) * (alloc[m.p.id] || 0), 0);
    sessionStorage.setItem("pendingRequest", JSON.stringify({
      veg, want, need,
      picked: picked.map(m => ({ p: m.p, qty: alloc[m.p.id] })),
      pay, total
    }));
    setBusy(false);
    r.push("/checkout?amount=" + total);
    return;
  }

  const ok = await s.placeRequest(veg, want, need, picked.map(m => ({ p: m.p, qty: alloc[m.p.id] })), pay);
  setBusy(false);
  if (ok) r.push("/orders");
}
return (
    <Shell role="retailer" title="Request Vegetables">
      <Card><form onSubmit={send} noValidate className="grid gap-6 md:grid-cols-[260px_1fr]">
        <Img src={photo} alt={veg || "Vegetable"} className="h-64 w-full rounded-xl" />
        <div className="space-y-3"><p className="text-xs text-ink/60">Fields marked * are required. This sends a request, and each farmer must accept it.</p>
          <label className="block text-sm font-medium">Vegetable <span className="text-red-600">*</span><select required value={veg} onChange={e => { setVeg(e.target.value); refill(e.target.value, want); }} className={inp}><option value="">Select a vegetable</option>{names.map(n => <option key={n}>{n}</option>)}</select></label>
          <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-medium">Quantity (kg) <span className="text-red-600">*</span><input required type="number" min={1} value={qty} onChange={e => { setQty(e.target.value); if (veg) refill(veg, +e.target.value); }} className={inp} /></label>
            <label className="block text-sm font-medium">Needed by <span className="text-red-600">*</span><input required type="date" value={need} onChange={e => setNeed(e.target.value)} className={inp} /></label></div>
          <details className="rounded-lg bg-mint/50 p-3" open><summary className="cursor-pointer text-sm font-semibold">My preferences (used to rank farmers, saved on this device)</summary>
            <div className="mt-2 grid gap-2 sm:grid-cols-2"><label className="text-sm">Rank farmers by<select value={prefs.priority} onChange={e => savePrefs({ ...prefs, priority: e.target.value as Prio })} className={inp}>{PRIOS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
              <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={prefs.organicOnly} onChange={e => savePrefs({ ...prefs, organicOnly: e.target.checked })} />Organic only</label></div></details>
          {ms.length > 0 && <div><p className="text-sm font-medium">Choose farmer(s) <span className="text-ink/60">(best match is pre-selected; split between farmers if one cannot supply it all)</span></p>
            {tied.length > 1 && <div role="status" className="mt-2 rounded-lg bg-amber-100 p-3 text-sm text-amber-900">{tied.length} farmers can supply {want} kg at the same price ({rs(tied[0].p.price)}/kg). You decide: change how farmers are ranked above, tap ★ to mark a favourite, pick by rating or distance below, or <button type="button" onClick={splitEqual} className="font-semibold underline">split equally between them</button>.</div>}
            <ul className="mt-2 space-y-2">{ms.map((m, i) => <li key={m.p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-mint/60 p-2 text-sm"><span><b>{m.p.farm}</b>{(() => { const b = getBank(m.p.farmer); return <span> - {b.bank} | {b.branch} | {b.acc}</span>; })()} {i === 0 && <span className="rounded-full bg-leaf px-2 py-0.5 text-xs text-white">Best match {m.score}%</span>} {m.tied && <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs text-white">Tie</span>}<br />Rs.{m.p.price}/kg · {m.p.stock} kg · {m.n ? `★ ${m.avg.toFixed(1)} (${m.n})` : "new farm"}{m.km !== null ? ` · ${m.km.toFixed(0)} km` : ""} · {m.p.fert || "fertilizer n/a"}<br /><span className="text-xs text-leaf">{m.why.join(" · ")}</span></span>
              <span className="flex items-center gap-2"><button type="button" aria-pressed={m.fav} aria-label={`${m.fav ? "Remove" : "Mark"} ${m.p.farm} as favourite`} onClick={() => savePrefs({ ...prefs, favourites: m.fav ? prefs.favourites.filter(f => f !== m.p.farm) : [...prefs.favourites, m.p.farm] })} className={m.fav ? "text-amber-500" : "text-ink/40"}><Star size={18} fill={m.fav ? "currentColor" : "none"} /></button>
                <label>Kg <input aria-label={`Kg from ${m.p.farm}`} type="number" min={0} max={m.p.stock} value={alloc[m.p.id] ?? ""} onChange={e => setAlloc({ ...alloc, [m.p.id]: +e.target.value })} className="w-20 rounded border border-black/10 px-2 py-1" /></label></span></li>)}</ul></div>}
          {veg && ms.length === 0 && <p role="alert" className="text-sm text-red-700">No farmer matches your preferences for {veg}. Turn off "Organic only" or choose another vegetable.</p>}
          
          <div className="rounded-lg bg-green-100 py-3 text-center text-lg font-bold text-green-900">Total Price: {rs(total)}</div>
          {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-leaf py-2.5 font-semibold text-white disabled:opacity-60">{busy ? "Sending…" : "Send Request"}</button></div></form></Card>
    </Shell>
  );
}
