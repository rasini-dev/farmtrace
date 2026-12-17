"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, QrCode } from "lucide-react";
import Shell from "@/components/Shell";
import { Card, Img } from "@/components/ui";
import { trust } from "@/lib/match";
import { downloadBatchLabel } from "@/lib/pdf";
import { useStore } from "@/lib/store";
const fmt = (s: string, add = 0) => { const t = new Date(s); t.setDate(t.getDate() + add); return `${String(t.getDate()).padStart(2, "0")}/${String(t.getMonth() + 1).padStart(2, "0")}`; };
export default function Details() {
  const { id } = useParams<{ id: string }>(); const s = useStore(); const p = s.products.find(x => x.id === id); const tr = p ? trust(p.farm, s.orders) : null;
  return (
    <Shell role="retailer" title="Vegetable Details" action={<Link href="/retailer" className="flex items-center gap-1 rounded-lg border border-black/20 px-3 py-1.5 text-sm"><ArrowLeft size={16} />Back</Link>}>
      {!p ? <Card><p>{s.ready ? "This vegetable is no longer listed." : "Loading…"}</p></Card> : <Card><div className="grid gap-6 md:grid-cols-2">
        <Img src={p.photo} alt={p.name} className="h-64 w-full rounded-xl" />
        <div><div className="flex items-center justify-between"><h2 className="text-3xl font-bold">{p.name}</h2><span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.stock > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{p.stock > 0 ? "In Stock" : "Out of stock"}</span></div>
          <ul className="mt-4 space-y-2 text-sm"><li><b>Farm:</b> {p.farm}</li><li><b>Farmer:</b> {p.farmer || "n/a"}</li><li><b>Harvest Date:</b> {p.harvest ? new Date(p.harvest).toLocaleDateString("en-GB") : "n/a"}</li><li><b>Fertilizer:</b> {p.fert || "n/a"} <i className="text-ink/60">(declared by the farmer)</i></li>
            <li><b>Batch ID:</b> {p.batch ? <Link href={`/trace/${p.batch}`} className="text-leaf underline">{p.batch}</Link> : "n/a"}</li><li><b>Available:</b> {p.stock} kg · <b>Rs.{p.price}/kg</b></li><li><b>Trust rating:</b> {tr && tr.n ? `★ ${tr.avg.toFixed(1)} (${tr.n} reviews)` : "New farm, no reviews yet"}</li></ul>
          <Link href={`/retailer/request?pid=${p.id}`} className="mt-5 inline-block rounded-lg bg-orange px-6 py-2.5 font-semibold text-white">Request</Link><Link href={s.live ? `/chat?with=${p.farmerId}&name=${encodeURIComponent(p.farm)}` : "/chat"} className="ml-2 mt-5 inline-block rounded-lg border border-leaf px-6 py-2.5 font-semibold text-leaf">Chat with farmer</Link>{p.batch && <button onClick={() => downloadBatchLabel({ id: p.batch, veg: p.name, qty: p.stock, date: p.harvest, farm: p.farm })} className="ml-2 mt-5 inline-flex items-center gap-1 rounded-lg border border-leaf px-6 py-2.5 font-semibold text-leaf"><QrCode size={16} />QR Label</button>}</div></div>
          <Link href={`/chat?with=${Number(String(p.farmerId).replace(/\D/g,"")) || 0}&name=${encodeURIComponent(p.farm ?? "")}`} className="mt-5 ml-2 inline-block rounded-lg bg-orange-600 px-4 py-2 text-white">Chat with farmer</Link>
        <ol className="flex items-start justify-between text-center text-sm">{[["Farm", fmt(p.harvest || "2026-11-28")], ["In Transit", fmt(p.harvest || "2026-11-28")], ["At Shop", fmt(p.harvest || "2026-11-28", 1)]].map(([a, b], i) => <li key={a} className="flex-1"><CheckCircle2 className="mx-auto text-leaf" /><p className="font-semibold">{a}</p><p className="text-ink/60">{b}</p>{i < 2 && null}</li>)}</ol>
        <p className="mt-3 text-xs text-ink/60">Expected journey. Real status appears on your order once the farmer starts delivery.</p></Card>}
    </Shell>
  );
}
