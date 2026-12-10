"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import TrackMap from "@/components/TrackMap";
import { Card } from "@/components/ui";
import { shipments } from "@/lib/mock";

const steps = ["Order confirmed", "Packed by farmer", "Out for delivery", "Delivered"];

export default function Track() {
  const [id, setId] = useState(""); const [q, setQ] = useState("");
  useEffect(() => { const p = new URLSearchParams(window.location.search).get("id") ?? ""; setId(p); setQ(p.trim().toUpperCase()); }, []);
  const s = shipments[q];

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-5">
      <Link href="/" className="font-head text-2xl font-extrabold text-deep">FarmLink</Link>
      <Card><h1 className="text-2xl font-bold">Track your order</h1>
        <form onSubmit={e => { e.preventDefault(); setQ(id.trim().toUpperCase()); }} className="mt-3 flex gap-2">
          <input aria-label="Tracking ID" value={id} onChange={e => setId(e.target.value)} placeholder="e.g. TRK-88412" className="flex-1 rounded-lg border border-black/10 px-3 py-2" />
          <button className="rounded-lg bg-leaf px-5 font-semibold text-white">Track</button></form>
        {q && !s && <p role="alert" className="mt-3 text-red-700">No shipment found for {q}. Check the ID and try again (demo: TRK-88412).</p>}
      </Card>

      {s && <>
        <Card>
          <h2>Order Details</h2>
          <p>Batch {s.batch}</p>
          <p>Order Confirmed</p>
          </Card>
          <Card>
            <p>DELIVERY DRIVER</p>
            <h3>Kamal Perera</h3>
            <p>WP CAB-1234</p>
            <p>Started: 9:25 AM</p>
            <a href="tel:0771234567" className="rounded-lg bg-leaf px-4 py-2 font-bold text-white">Call Driver</a>
          </Card>
        
        

        <Card><h2 className="mb-3 text-lg font-bold">Delivery route</h2><TrackMap from={s.from} to={s.to} /></Card>
      </>}
    </main>
  );
}
