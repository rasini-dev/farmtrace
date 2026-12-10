"use client";
import Link from "next/link";
import { Star } from "lucide-react";
import Shell from "@/components/Shell";
import { Badge, Card, DataTable } from "@/components/ui";
import { downloadPdf } from "@/lib/pdf";
import { useRole } from "@/lib/prefs";
import { useStore } from "@/lib/store";
export default function Orders() {
  const role = useRole(); const s = useStore();
  const rows = s.mine(role).map(o => ({ ...o, total: +(o.qty * o.price).toFixed(2) }));
  return (
    <Shell role={role} title="Order history" sub="Every request and order, with batch ID, transport and invoice.">
      <Card><DataTable rows={rows} file="order-history.csv" filterKey="status" empty="No orders yet." cols={[
        { key: "id", label: "Order" }, { key: "reqId", label: "Request" }, { key: "farm", label: "Farm" }, { key: "product", label: "Vegetable" }, { key: "qty", label: "Kg" }, { key: "total", label: "Total (Rs.)" },
        { key: "status", label: "Status", render: o => <Badge s={o.status} /> }, { key: "payStatus", label: "Payment", render: o => <Badge s={o.payStatus} /> },
        { key: "batch", label: "Batch ID", render: o => o.batch ? <Link href={`/trace/${o.batch}`} className="text-leaf underline">{o.batch}</Link> : "–" },
        { key: "transport", label: "Transport", render: o => o.transport || "–" },
        { key: "action", label: "Actions", render: o => <span className="flex flex-wrap items-center gap-2"><Link href={`/orders/${o.id}`} className="text-leaf underline">Track</Link>
          <button className="text-leaf underline" onClick={() => downloadPdf(`Invoice ${o.id} | Farm: ${o.farm || "-"} | Batch: ${o.batch || "-"} | Payment: ${o.payMethod} (${o.payStatus})`, [[o.product, `${o.qty} kg`, `Rs. ${o.price}`, `Rs. ${o.qty * o.price}`]], ["Product", "Quantity", "Unit price", "Total"], `invoice-${o.id}.pdf`)}>Invoice PDF</button>
          {o.status === "Delivered" && (o.rating ? <span>★ {o.rating}/5</span> : role === "retailer" ? <span role="group" aria-label="Rate this farm" className="flex">{[1, 2, 3, 4, 5].map(k => <button key={k} aria-label={`${k} star${k > 1 ? "s" : ""}`} onClick={() => s.rateOrder(o.id, k)} className="text-amber-500"><Star size={16} /></button>)}</span> : null)}</span> },
      ]} /></Card>
    </Shell>
  );
}
