"use client";
import { useState } from "react";
import { Boxes, ClipboardList, ShieldAlert, Users } from "lucide-react";
import Shell from "@/components/Shell";
import Chart from "@/components/Chart";
import { Badge, Card, DataTable, Img, Stat } from "@/components/ui";
import { downloadPdf } from "@/lib/pdf";
import { rs, when } from "@/lib/mock";
import { useStore } from "@/lib/store";
const TABS = ["Overview", "Users", "Listings", "Orders & Disputes", "Announcements", "Audit log"] as const; const ST = ["Pending", "Accepted", "Shipped", "Delivered", "Rejected"];
const b = "rounded px-3 py-1 text-xs font-semibold text-white";
export default function Admin() {
  const s = useStore(); const [tab, setTab] = useState<(typeof TABS)[number]>("Overview"); const [msg, setMsg] = useState(""); const n = (x: number | string) => (s.ready ? String(x) : "…");
  const pending = s.users.filter(u => u.status === "Pending").length, open = s.orders.filter(o => o.dispute === "Open").length, awaiting = s.orders.filter(o => o.payStatus === "Awaiting confirmation").length;
  const ask = (q: string) => (window.prompt(q) ?? "").trim(); const rows = s.orders.map(o => ({ ...o, total: o.qty * o.price }));
  return (
    <Shell role="admin" title="Admin dashboard" sub="Approve accounts, moderate listings, resolve disputes and keep the platform healthy.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<Users size={22} />} label="Total users" value={n(s.users.length)} note={`${pending} awaiting approval`} /><Stat icon={<Boxes size={22} />} label="Active listings" value={n(s.products.length)} />
        <Stat icon={<ClipboardList size={22} />} label="Total orders" value={n(s.orders.length)} note={`${awaiting} payments to confirm`} /><Stat icon={<ShieldAlert size={22} />} label="Open disputes" value={n(open)} />
      </div>
      <div role="tablist" className="mt-6 flex flex-wrap gap-2">{TABS.map(t => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === t ? "bg-leaf text-white" : "bg-mint"}`}>{t}</button>)}</div>
      <div className="mt-4 space-y-4">
        {tab === "Overview" && <><Card><h2 className="mb-2 text-lg font-bold">Tasks waiting for you</h2><ul className="space-y-2 text-sm">
          <li className="flex items-center justify-between">{pending} account(s) waiting for approval<button className={`${b} bg-leaf`} onClick={() => setTab("Users")}>Review</button></li>
          <li className="flex items-center justify-between">{open} open dispute(s)<button className={`${b} bg-leaf`} onClick={() => setTab("Orders & Disputes")}>Review</button></li>
          <li className="flex items-center justify-between">{awaiting} payment(s) awaiting the farmer&apos;s confirmation<button className={`${b} bg-leaf`} onClick={() => setTab("Orders & Disputes")}>View</button></li></ul>
          <button className="mt-3 rounded-lg border border-leaf px-4 py-2 text-sm font-medium text-leaf" onClick={() => downloadPdf("Platform report", [["Users", String(s.users.length)], ["Listings", String(s.products.length)], ["Orders", String(s.orders.length)], ["Delivered kg", String(s.orders.filter(o => o.status === "Delivered").reduce((t, o) => t + o.qty, 0))], ["Sales value", rs(s.orders.filter(o => o.status === "Delivered").reduce((t, o) => t + o.qty * o.price, 0))], ["Open disputes", String(open)]], ["Measure", "Value"], "farmlink-report.pdf")}>Download report (PDF)</button></Card>
          <div className="grid gap-4 lg:grid-cols-2"><Card><h2 className="mb-2 font-bold">Orders by status</h2><Chart type="bar" labels={ST} data={ST.map(k => s.orders.filter(o => o.status === k).length)} label="Orders by status" /></Card><Card><h2 className="mb-2 font-bold">Users by role</h2><Chart type="doughnut" labels={["Farmer", "Retailer"]} data={["Farmer", "Retailer"].map(r => s.users.filter(u => u.role === r).length)} label="Users by role" /></Card></div></>}
        {tab === "Users" && <Card><h2 className="mb-3 text-lg font-bold">User management</h2><DataTable rows={s.users} file="users.csv" filterKey="status" empty="No users." cols={[{ key: "name", label: "User" }, { key: "role", label: "Role" }, { key: "joined", label: "Joined" }, { key: "status", label: "Status", render: u => <Badge s={u.status} /> },
          { key: "action", label: "Action", render: u => u.status === "Pending" ? <span className="flex gap-2"><button className={`${b} bg-leaf`} onClick={() => s.setUserStatus(u.id, "Active")}>Approve</button><button className={`${b} bg-red-600`} onClick={() => s.setUserStatus(u.id, "Suspended")}>Reject</button></span> : u.status === "Active" ? <button className={`${b} bg-red-600`} onClick={() => s.setUserStatus(u.id, "Suspended")}>Suspend</button> : <button className={`${b} bg-leaf`} onClick={() => s.setUserStatus(u.id, "Active")}>Reactivate</button> }]} /></Card>}
        {tab === "Listings" && <Card><h2 className="mb-1 text-lg font-bold">Listing moderation</h2><p className="mb-3 text-sm text-ink/70">Remove listings that are fake, unsafe or expired. The reason is saved in the audit log.</p><DataTable rows={s.products} file="listings.csv" empty="No listings." cols={[{ key: "photo", label: "Photo", render: p => <Img src={p.photo} alt={p.name} className="h-10 w-10 rounded text-lg" /> }, { key: "name", label: "Vegetable" }, { key: "farm", label: "Farm" }, { key: "price", label: "Rs./kg" }, { key: "stock", label: "Stock (kg)" }, { key: "batch", label: "Batch ID" },
          { key: "action", label: "Action", render: p => <button className={`${b} bg-red-600`} onClick={() => { const w = ask(`Why remove ${p.name} (${p.farm})?`); if (w) s.adminRemoveListing(p.id, w); }}>Remove</button> }]} /></Card>}
        {tab === "Orders & Disputes" && <Card><h2 className="mb-3 text-lg font-bold">Orders, payments and disputes</h2><DataTable rows={rows} file="all-orders.csv" filterKey="status" empty="No orders." cols={[{ key: "id", label: "Order" }, { key: "customer", label: "Retailer" }, { key: "farm", label: "Farm" }, { key: "product", label: "Vegetable" }, { key: "qty", label: "Kg" }, { key: "total", label: "Total (Rs.)" }, { key: "status", label: "Status", render: o => <Badge s={o.status} /> }, { key: "payStatus", label: "Payment", render: o => <Badge s={o.payStatus} /> },
          { key: "dispute", label: "Dispute", render: o => o.dispute ? <span title={o.disputeNote}><Badge s={o.dispute} /></span> : "–" },
          { key: "action", label: "Action", render: o => <span className="flex flex-wrap gap-2">{o.dispute === "Open" && <button className={`${b} bg-leaf`} onClick={() => { const r = ask(`Problem: ${o.disputeNote}\n\nHow was it resolved?`); if (r) s.resolveDispute(o.id, r); }}>Resolve</button>}{["Pending", "Accepted"].includes(o.status) && <button className={`${b} bg-red-600`} onClick={() => { const w = ask(`Why cancel ${o.id}?`); if (w) s.cancelOrder(o.id, w); }}>Cancel</button>}</span> }]} /></Card>}
        {tab === "Announcements" && <Card><h2 className="mb-1 text-lg font-bold">Announcements</h2><p className="mb-3 text-sm text-ink/70">Send a notice to every user (price alerts, holidays, system downtime).</p>
          <form onSubmit={e => { e.preventDefault(); s.announce(msg.trim()); setMsg(""); }} className="flex flex-wrap gap-2"><input required aria-label="Announcement" maxLength={200} value={msg} onChange={e => setMsg(e.target.value)} placeholder="Write an announcement *" className="min-w-60 flex-1 rounded-lg border border-black/10 px-3 py-2" /><button className="rounded-lg bg-leaf px-5 font-semibold text-white">Send to all</button></form>
          <ul className="mt-4 space-y-1 text-sm">{s.audit.filter(a => a.text.startsWith("Announcement:")).map(a => <li key={a.id}>{a.text.replace("Announcement: ", "📢 ")} <span className="text-xs text-ink/50" suppressHydrationWarning>{when(a.at)}</span></li>)}</ul></Card>}
        {tab === "Audit log" && <Card><h2 className="mb-3 text-lg font-bold">Audit log</h2>{s.audit.length === 0 ? <p className="py-6 text-center text-ink/60">No admin actions yet.</p> : <ul className="space-y-2 text-sm">{s.audit.map(a => <li key={a.id} className="flex justify-between gap-3 border-t border-black/10 pt-2"><span>{a.text}</span><span className="shrink-0 text-xs text-ink/50" suppressHydrationWarning>{when(a.at)}</span></li>)}</ul>}</Card>}
      </div>
    </Shell>
  );
}
