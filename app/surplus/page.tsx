"use client";
import { useState } from "react";
import Shell from "@/components/Shell";
import { Card } from "@/components/ui";
import { rs } from "@/lib/mock";
import { useRole } from "@/lib/prefs";
import { useStore } from "@/lib/store";
const inp = "rounded-lg border border-black/10 px-3 py-2";
export default function Surplus() {
  const role = useRole(); const s = useStore(); const [f, setF] = useState({ product: "", kg: "", days: "", price: "" }); const [busy, setBusy] = useState(false);
  const risk = s.surplus.filter(i => !i.claimedBy).reduce((t, i) => t + i.kg, 0);
  const tone = (d: number) => d <= 1 ? "bg-red-100 text-red-800" : d <= 2 ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800";
  async function add(e: React.FormEvent) { e.preventDefault(); setBusy(true); const ok = await s.postSurplus({ product: f.product.trim(), kg: +f.kg, days: +f.days, price: +f.price }); setBusy(false); if (ok) setF({ product: "", kg: "", days: "", price: "" }); }
  return (
    <Shell role={role} title="Surplus produce" sub="Surplus vegetables at risk of waste, offered at a discount.">
      <p role="status" className="mb-5 rounded-lg bg-amber-100 px-4 py-3 text-amber-900">{risk} kg is still at risk of waste. Claim it before it spoils.</p>
      {role === "farmer" && <Card className="mb-5"><h2 className="mb-1 text-lg font-bold">Post surplus produce</h2><p className="mb-3 text-sm text-ink/60">All fields are required.</p>
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-5">
          <input required aria-label="Vegetable" placeholder="Vegetable" value={f.product} onChange={e => setF({ ...f, product: e.target.value })} className={inp} />
          <input required type="number" min={1} aria-label="Quantity in kg" placeholder="Kg" value={f.kg} onChange={e => setF({ ...f, kg: e.target.value })} className={inp} />
          <input required type="number" min={0} max={30} aria-label="Days left" placeholder="Days left" value={f.days} onChange={e => setF({ ...f, days: e.target.value })} className={inp} />
          <input required type="number" min={0} aria-label="Discount price per kg" placeholder="Rs. / kg" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} className={inp} />
          <button disabled={busy} className="rounded-lg bg-leaf py-2 font-semibold text-white disabled:opacity-60">Post</button></form></Card>}
      {s.surplus.length === 0 && <p className="py-8 text-center text-ink/60">No surplus produce right now.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{s.surplus.map(i => <Card key={i.id}><div className="flex items-start justify-between"><h3 className="text-lg font-bold">{i.product}</h3><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone(i.days)}`}>{i.days} day{i.days === 1 ? "" : "s"} left</span></div>
        <p className="text-sm text-ink/70">{i.farm}</p><p className="mt-2">{i.kg} kg at <b>{rs(i.price)}</b> / kg</p>
        {role === "retailer" && <button disabled={!!i.claimedBy} onClick={() => s.claimSurplus(i.id)} className="mt-3 w-full rounded-lg bg-leaf py-2 font-semibold text-white disabled:opacity-50">{i.claimedBy ? "Claimed" : "Claim this produce"}</button>}</Card>)}</div>
    </Shell>
  );
}
