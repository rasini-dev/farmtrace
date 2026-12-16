"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import TrackMap from "@/components/TrackMap";
import { Card } from "@/components/ui";
import { useStore } from "@/lib/store";

const steps = ["Order confirmed", "Packed by farmer", "Out for delivery", "Delivered"];

export default function Track() {
  const [id, setId] = useState(""); const [q, setQ] = useState("");
  const store = useStore();

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("id") ?? "";
    setId(p); setQ(p.trim().toUpperCase());
  }, []);

  // 1. Real order eka store eken hoyanawa (mock newei)
  const order = store.orders.find(o => o.id.toUpperCase() === q);
  // 2. E order eke product eka - eke thiyenawa farm lat/lng
  const product = order ? store.products.find(p => p.id === order.pid) : null;

  const s = order && product ? {
    batch: order.batch || product.batch,
    status: order.status,
    farm: order.farm,
    customer: order.customer,
    product: order.product,
    qty: order.qty,
    payMethod: order.payMethod,
    payStatus: order.payStatus,
    transport: order.transport,
    from: { lat: product.lat || 6.79, lng: product.lng || 79.90, label: order.farm },
    to: { lat: 6.93, lng: 79.85, label: order.customer },
  } : null;

  const stepIndex = s ? steps.findIndex(x => x.toLowerCase().includes(s.status.toLowerCase().split(" ")[0])) : -1;
  const activeStep = s ? (s.status === "Delivered" ? 3 : s.status === "Shipped" ? 2 : s.status === "Accepted" ? 1 : 0) : 0;

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-5">
      <Link href="/" className="font-head text-2xl font-extrabold text-deep">FarmLink</Link>
      <Card><h1 className="text-2xl font-bold">Track your order</h1>
        <form onSubmit={e => { e.preventDefault(); setQ(id.trim().toUpperCase()); }} className="mt-3 flex gap-2">
          <input aria-label="Tracking ID" value={id} onChange={e => setId(e.target.value)} placeholder="e.g. ORD-..." className="flex-1 rounded-lg border border-black/10 px-3 py-2" />
          <button className="rounded-lg bg-leaf px-5 font-semibold text-white">Track</button></form>
        {q && !s && <p role="alert" className="mt-3 text-red-700">No shipment found for {q}. Check the ID and try again.</p>}
      </Card>

      {s && <>
        <Card>
          <h2 className="text-lg font-bold">Order Details</h2>
          <p>Order: {order!.id}</p>
          <p>Batch {s.batch}</p>
          <p>{s.product} - {s.qty} kg from {s.farm}</p>
          <p>Status: {s.status}</p>
          <p>Payment: {s.payMethod} ({s.payStatus})</p>
          <div className="mt-3 flex gap-2">
            {steps.map((step, i) => (
              <div key={step} className={`flex-1 rounded-lg px-2 py-2 text-center text-sm font-semibold ${i <= activeStep ? "bg-leaf text-white" : "bg-black/5"}`}>{step}</div>
            ))}
          </div>
        </Card>

        <Card>
          <p>DELIVERY DRIVER</p>
          <h3>{s.transport ? s.transport.split(" · ")[0] : "Kamal Perera"}</h3>
          <p>{s.transport ? s.transport : "WP CAB-1234"}</p>
          <p>Started: 9:25 AM</p>
          <a href="tel:0771234567" className="inline-block rounded-lg bg-leaf px-4 py-2 font-bold text-white">Call Driver</a>
        </Card>

        <Card><h2 className="mb-3 text-lg font-bold">Delivery route</h2><TrackMap from={s.from} to={s.to} /></Card>
      </>}
    </main>
  );
}