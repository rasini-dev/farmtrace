"use client";
import Link from "next/link";
import { DollarSign, Leaf, Recycle, ShoppingCart } from "lucide-react";
import Shell from "@/components/Shell";
import { Badge, Card, Img, Stat } from "@/components/ui";
import { img, rs, when } from "@/lib/mock";
import { useStore } from "@/lib/store";
export default function Farmer() {
  const s = useStore(); const n = (x: string | number) => (s.ready ? String(x) : "…"); const mine = s.mine("farmer"), prods = s.myProducts();
  const sales = mine.filter(o => o.status === "Delivered").reduce((t, o) => t + o.qty * o.price, 0);
  const sold = mine.filter(o => !["Pending", "Rejected"].includes(o.status)).reduce((t, o) => t + o.qty, 0), left = prods.reduce((t, p) => t + p.stock, 0); // "Sold Through" = share of harvest that found a buyer
  return (
    <Shell role="farmer" title="Farmer Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<Leaf size={22} />} label="Total Stock" value={n(prods.length)} /><Stat icon={<ShoppingCart size={22} />} label="Pending Requests" value={n(mine.filter(o => o.status === "Pending").length)} />
        <Stat icon={<DollarSign size={22} />} label="Total Sales" value={n(rs(sales))} /><Stat icon={<Recycle size={22} />} label="Sold Through" value={n((sold + left ? Math.round((100 * sold) / (sold + left)) : 0) + "%")} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2"><div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold">Recent Requests</h2><Link href="/farmer/orders" className="text-sm font-semibold text-leaf">View All →</Link></div>
          {mine.length === 0 && <p className="py-6 text-center text-ink/60">No requests yet. Retailers' requests will appear here.</p>}
          {mine.slice(0, 4).map(o => <div key={o.id} className="flex items-center justify-between border-t border-black/10 py-3"><div><p className="font-semibold">{o.customer}</p><p className="text-sm text-ink/70">{o.product} - {o.qty} kg</p></div><div className="text-right"><p className="text-xs text-ink/60" suppressHydrationWarning>{when(o.at)}</p><Badge s={o.status} /></div></div>)}</Card>
        <div className="relative min-h-56 overflow-hidden rounded-xl"><Img src={img.market} alt="Fresh vegetables" className="absolute inset-0 h-full w-full" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" /><p className="absolute bottom-4 left-4 right-4 font-head text-lg font-bold text-white">Together for a Sustainable Future 🌱</p></div>
      </div>
    </Shell>
  );
}
