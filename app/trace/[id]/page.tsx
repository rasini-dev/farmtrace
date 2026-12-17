"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Batch } from "@/lib/store";
import { useParams } from "next/navigation";
import { Leaf } from "lucide-react";
import TrackMap from "@/components/TrackMap";
import { Card } from "@/components/ui";
import { shipments } from "@/lib/mock";
import { useStore } from "@/lib/store";
import { geocodeLocation } from "@/lib/geocode";
// Public page opened by scanning a batch QR code. With the Laravel backend this will fetch GET /api/trace/{id}.
export default function Trace() {
  const { id } = useParams<{ id: string }>(); const key = decodeURIComponent(id).toUpperCase(); const { batches, orders, ready } = useStore();
  const [remote, setRemote] = useState<Batch | null>(null);
  useEffect(() => { api<Record<string, string | number>>(`/trace/${key}`).then(r => setRemote({ id: String(r.code), veg: String(r.veg), qty: Number(r.quantity_kg), date: String(r.harvested_on), farm: String(r.farm), fert: String(r.fertilizer ?? ""), fertDate: String(r.harvested_on ?? "") })).catch(() => {}); }, [key]);
  const sh = shipments[key];
  const order = orders?.find((x: any) => x.batch == key);
  const [dn, dp, vn, et] = (order?.transport || "").split(new RegExp(String.fromCharCode(8226)+"|"+String.fromCharCode(183))).map(s=>s.trim());
const b = remote ?? batches.find(x => x.id == key) ?? (order ? { id: String(order.batch), veg: String(order.product), qty: Number(order.qty), farm: String(order.farm || "-"), date: String((order as any).date || new Date().toISOString().slice(0,10)), fert: "" } as Batch : undefined);
  const age = b ? Math.max(0, Math.floor((Date.now() - new Date(b.date).getTime()) / 864e5)) : 0;
  const farmPlace = String((order as any)?.farmLocation || (order as any)?.farm_location || (order as any)?.farmerLocation || "");
  const retailPlace = String((order as any)?.retailerLocation || (order as any)?.retailer_location || (order as any)?.deliveryLocation || (order as any)?.location || "");
  const [fromPos, setFromPos] = useState<[number, number] | null>(null);
  const [toPos, setToPos] = useState<[number, number] | null>(null);
  useEffect(() => {
    if (farmPlace) geocodeLocation(farmPlace).then(setFromPos);
    if (retailPlace) geocodeLocation(retailPlace).then(setToPos);
  }, [farmPlace, retailPlace]);
  const fresh = age <= 3 ? ["Fresh", "bg-green-100 text-green-800"] : age <= 6 ? ["Sell soon", "bg-amber-100 text-amber-800"] : ["Expiring", "bg-red-100 text-red-800"];
  const steps = b ? [["Harvested", b.date, b.farm], ["Packed and batch-coded", b.date, b.id], ["In transit", sh ? `ETA ${sh.eta}` : "Pending", sh ? "On route to retailer" : "Not shipped yet"], ["Delivered", sh && sh.step >= 3 ? "Done" : "Pending", sh ? sh.retailer : "Awaiting order"]] : [];
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-5">
      <Link href="/" className="flex items-center gap-2 font-head text-2xl font-extrabold text-deep"><Leaf /> FarmLink</Link>
      {!ready && !remote ? <div className="h-40 animate-pulse rounded-xl bg-mint" /> : !b ? <Card><h1 className="text-2xl font-bold">Batch not found</h1><p className="mt-2 text-ink/70">We could not find {key}. Check the QR code or ask the farmer for a new label.</p></Card> : <>
        <Card><div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold">{b.veg}</h1><span className={`rounded-full px-3 py-1 text-sm font-semibold ${fresh[1]}`}>{fresh[0]} · {age} day{age === 1 ? "" : "s"} since harvest</span></div>
          <p className="mt-1 text-ink/70">Batch {b.id} · {b.qty} kg · {b.farm}</p>{b.fert && <p className="mt-1 text-sm">Fertiliser: <b>{b.fert}</b> (last applied {b.fertDate || "n/a"}). <i className="text-ink/60">Declared by the farmer, not lab-verified.</i></p>}</Card>
        <Card><h2 className="mb-3 text-lg font-bold">Journey</h2><ol className="space-y-3">{steps.map(([t, d, x]) => <li key={t} className="flex gap-3"><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-leaf" /><div><b>{t}</b><p className="text-sm text-ink/70">{d} · {x}</p></div></li>)}</ol></Card>
        {fromPos && toPos && <Card><h2 className="mb-3 text-lg font-bold">Delivery route</h2><p className="mb-2 text-sm">{farmPlace} to {retailPlace}</p><TrackMap from={fromPos} to={toPos} /></Card>}
        {dn && <div className="block rounded-lg border bg-white p-4">
<h2 className="mb-3 text-lg font-bold">Driver Details</h2>
<p className="block">Driver: {dn}</p>
<p className="block">Phone: {dp}</p>
<p className="block">Vehicle: {vn}</p>
<p className="block">{et}</p>
<a href={`tel:${dp}`} className="block text-green-700 font-bold">Call Driver</a>
</div>}
</>}
</main>
  );
}