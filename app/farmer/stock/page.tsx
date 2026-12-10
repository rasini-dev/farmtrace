"use client";
import { useState } from "react";
import Link from "next/link";
import { Pencil, QrCode, Search, Trash2 } from "lucide-react";
import Shell from "@/components/Shell";
import { Badge, Card, Img } from "@/components/ui";
import { downloadBatchLabel } from "@/lib/pdf";
import { useStore } from "@/lib/store";
export default function Stock() {
  const s = useStore(); const [q, setQ] = useState(""); const [f, setF] = useState(""); const [page, setPage] = useState(0);
  const list = s.myProducts().filter(p => (p.name + p.batch).toLowerCase().includes(q.toLowerCase()) && (!f || (f === "Active" ? p.stock > 0 : p.stock === 0)));
  const pages = Math.max(1, Math.ceil(list.length / 5)), cur = Math.min(page, pages - 1), view = list.slice(cur * 5, cur * 5 + 5);
  return (
    <Shell role="farmer" title="My Inventory" action={<Link href="/farmer/listing" className="rounded-lg bg-orange px-4 py-2.5 font-semibold text-white">+ Add Listing</Link>}>
      <Card>
        <div className="mb-4 flex flex-wrap gap-2"><label className="relative min-w-52 flex-1"><Search size={16} className="absolute left-3 top-3 text-ink/50" /><input aria-label="Search" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} placeholder="Search by crop or batch ID..." className="w-full rounded-lg border border-black/10 py-2 pl-9 pr-3" /></label>
          <select aria-label="Filter" value={f} onChange={e => { setF(e.target.value); setPage(0); }} className="rounded-lg border border-black/10 px-3 py-2"><option value="">Filter</option><option>Active</option><option>Out of stock</option></select></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-mint/60 text-ink/70"><tr>{["Vegetable", "Quantity", "Price (Rs.)", "Batch ID", "Status", "Action"].map(h => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
          <tbody>{view.map(p => <tr key={p.id} className="border-t border-black/10"><td className="px-3 py-3"><span className="flex items-center gap-3"><Img src={p.photo} alt={p.name} className="h-10 w-10 rounded-full text-lg" />{p.name}</span></td><td className="px-3">{p.stock} kg</td><td className="px-3">{p.price}</td><td className="px-3">{p.batch}</td><td className="px-3"><Badge s={p.stock > 0 ? "Active" : "Out of stock"} /></td>
            <td className="px-3"><span className="flex gap-3"><Link href={`/farmer/listing?id=${p.id}`} aria-label={`Edit ${p.name}`} className="text-leaf"><Pencil size={16} /></Link><button aria-label={`QR label for ${p.name}`} className="text-leaf" onClick={() => downloadBatchLabel({ id: p.batch, veg: p.name, qty: p.stock, date: p.harvest, farm: p.farm })}><QrCode size={16} /></button><button aria-label={`Delete ${p.name}`} className="text-red-600" onClick={() => confirm(`Delete ${p.name} (${p.batch})?`) && s.removeListing(p.id)}><Trash2 size={16} /></button></span></td></tr>)}</tbody></table></div>
        {list.length === 0 && <p className="py-8 text-center text-ink/60">No listings yet. Tap Add Listing.</p>}
        <div className="mt-3 flex items-center justify-between text-sm"><span>Showing {list.length ? cur * 5 + 1 : 0}-{Math.min(list.length, cur * 5 + 5)} of {list.length} items</span><span className="flex items-center gap-2"><button disabled={cur === 0} onClick={() => setPage(cur - 1)} className="rounded border border-black/10 px-3 py-1 disabled:opacity-40">Previous</button>{cur + 1} / {pages}<button disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} className="rounded border border-black/10 px-3 py-1 disabled:opacity-40">Next</button></span></div>
      </Card>
    </Shell>
  );
}
