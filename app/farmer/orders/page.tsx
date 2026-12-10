"use client";
import { useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card } from "@/components/ui";
import { rs, when } from "@/lib/mock";
import { useStore } from "@/lib/store";
const inp = "rounded-lg border border-black/10 px-3 py-2";
export default function FarmerOrders() {
  const s = useStore(); const mine = s.mine("farmer"); const [tab, setTab] = useState("Pending"); const [ship, setShip] = useState<string | null>(null); const [sf, setSf] = useState({ driver: "", vehicle: "", phone: "", eta: "" });
  const tabs: Record<string, typeof mine> = { Pending: mine.filter(o => o.status === "Pending"), Accepted: mine.filter(o => ["Accepted", "Shipped", "Delivered"].includes(o.status)), Rejected: mine.filter(o => o.status === "Rejected") };
  const go = (e: React.FormEvent) => { e.preventDefault(); if (ship) s.shipOrder(ship, `${sf.driver} · ${sf.phone} · ${sf.vehicle} · ETA ${sf.eta}`); setShip(null); setSf({ driver: "", vehicle: "", phone: "", eta: "" }); };
  const btn = "rounded px-3 py-1 text-xs font-semibold text-white";
  return (
    <Shell role="farmer" title="Order Requests">
      {ship && <Card className="mb-4"><h2 className="mb-1 text-lg font-bold">Start delivery for {ship}</h2><p className="mb-3 text-sm text-ink/60">All fields are required. The retailer sees these details.</p>
        <form onSubmit={go} className="grid gap-3 sm:grid-cols-4"><input required aria-label="Driver name" placeholder="Driver name *" value={sf.driver} onChange={e => setSf({ ...sf, driver: e.target.value })} className={inp} /><input required aria-label="Vehicle number" placeholder="Vehicle no. *" value={sf.vehicle} onChange={e => setSf({ ...sf, vehicle: e.target.value })} className={inp} />
          <input required type="tel" aria-label="Driver phone" placeholder="Driver phone *" value={sf.phone} onChange={e => setSf({ ...sf, phone: e.target.value })} className={inp} /><input required type="time" aria-label="Estimated arrival" title="Estimated arrival" value={sf.eta} onChange={e => setSf({ ...sf, eta: e.target.value })} className={inp} />
          <span className="flex gap-2 sm:col-span-4"><button className="rounded-lg bg-leaf px-5 py-2 font-semibold text-white">Confirm</button><button type="button" onClick={() => setShip(null)} className="rounded-lg border border-black/20 px-5 py-2">Cancel</button></span></form></Card>}
      <Card>
        <div role="tablist" className="mb-4 flex gap-6 border-b border-black/10">{Object.keys(tabs).map(t => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`-mb-px border-b-2 pb-2 font-medium ${tab === t ? "border-orange text-orange" : "border-transparent text-ink/70"}`}>{t} ({tabs[t].length})</button>)}</div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-ink/60"><tr>{["Shop Name", "Vegetable", "Quantity", "Total Price", "Request Date", "Payment", "Action"].map(h => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{tabs[tab].map(o => <tr key={o.id} className="border-t border-black/10"><td className="py-3 pr-3">{o.customer}</td><td className="pr-3">{o.product}</td><td className="pr-3">{o.qty} kg</td><td className="pr-3">{rs(o.qty * o.price)}</td><td className="pr-3" suppressHydrationWarning>{when(o.at)}</td><td className="pr-3"><Badge s={o.payStatus} /> <Link href={`/orders/${o.id}`} className="text-xs text-leaf underline">Details</Link></td>
            <td>{o.status === "Pending" ? <span className="flex gap-2"><button className={`${btn} bg-leaf`} onClick={() => s.setOrderStatus(o.id, "Accepted")}>Accept</button><button className={`${btn} bg-red-600`} onClick={() => s.setOrderStatus(o.id, "Rejected")}>Reject</button></span>
              : o.status === "Accepted" ? <button className={`${btn} bg-leaf`} onClick={() => setShip(o.id)}>Start delivery</button> : o.status === "Shipped" ? <button className={`${btn} bg-leaf`} onClick={() => s.setOrderStatus(o.id, "Delivered")}>Mark delivered</button> : <Badge s={o.status} />}</td></tr>)}</tbody></table></div>
        {tabs[tab].length === 0 && <p className="py-8 text-center text-ink/60">Nothing here yet.</p>}
      </Card>
    </Shell>
  );
}
