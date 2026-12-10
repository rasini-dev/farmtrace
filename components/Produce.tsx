"use client";
import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import Shell from "@/components/Shell";
import { Card, Img } from "@/components/ui";
import { catOf } from "@/lib/mock";
import { useStore } from "@/lib/store";
const CATS = ["All", "Leafy Greens", "Root Vegetables", "Fruits", "Others"];
export default function Produce({ title }: { title: string }) {
  const s = useStore(); const [q, setQ] = useState(""); const [cat, setCat] = useState("All"); const [sort, setSort] = useState("");
  const list = s.products.filter(p => p.stock > 0 && (cat === "All" || catOf(p.name) === cat) && (p.name + p.farm).toLowerCase().includes(q.toLowerCase())).sort((a, b) => sort === "lo" ? a.price - b.price : sort === "hi" ? b.price - a.price : 0);
  return (
    <Shell role="retailer" title={title}>
      <Card>
        <div className="flex flex-wrap gap-2"><label className="relative min-w-52 flex-1"><Search size={16} className="absolute left-3 top-3 text-ink/50" /><input aria-label="Search vegetables" value={q} onChange={e => setQ(e.target.value)} placeholder="Search vegetables..." className="w-full rounded-lg border border-black/10 py-2 pl-9 pr-3" /></label>
          <select aria-label="Filter" value={sort} onChange={e => setSort(e.target.value)} className="rounded-lg border border-black/10 px-3 py-2"><option value="">Filter</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></div>
        <div className="my-4 flex flex-wrap gap-2">{CATS.map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`rounded-full px-4 py-1.5 text-sm font-medium ${cat === c ? "bg-leaf text-white" : "bg-mint"}`}>{c}</button>)}</div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map(p => <article key={p.id} className="lift overflow-hidden rounded-xl bg-surface ring-1 ring-black/10">
          <Link href={`/retailer/produce/${p.id}`}><Img src={p.photo} alt={p.name} className="h-32 w-full" /></Link>
          <div className="p-3"><h3 className="font-bold">{p.name}</h3><p className="text-xs text-ink/60">{p.farm}</p><p className="font-semibold text-deep">Rs.{p.price}/kg</p><p className="text-xs text-ink/70">Available: {p.stock} kg</p>
            <Link href={`/retailer/request?pid=${p.id}`} className="mt-2 block rounded-lg bg-leaf py-1.5 text-center text-sm font-semibold text-white">Request</Link></div></article>)}</div>
        {list.length === 0 && <p className="py-8 text-center text-ink/60">No vegetables match. Try another search or category.</p>}
      </Card>
    </Shell>
  );
}
