"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Boxes, ClipboardList, LayoutDashboard, LogOut, MapPin, MessageCircle, Recycle, Settings, ShoppingCart, Store, User } from "lucide-react";
import Logo from "@/components/Logo";
import { usePrefs, Role } from "@/lib/prefs";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
const ic: Record<string, React.ReactNode> = { Dashboard: <LayoutDashboard size={18} />, "My Stock": <Boxes size={18} />, Orders: <ClipboardList size={18} />, "Browse Produce": <Store size={18} />, "My Orders": <ShoppingCart size={18} />, Chat: <MessageCircle size={18} />, Profile: <User size={18} />, Settings: <Settings size={18} />, Surplus: <Recycle size={18} />, "Farm Map": <MapPin size={18} /> };
const nav: Record<Role, [string, string][]> = {
  farmer: [["Dashboard", "/farmer"], ["My Stock", "/farmer/stock"], ["Orders", "/farmer/orders"], ["Chat", "/chat"], ["Surplus", "/surplus"], ["Farm Map", "/map"], ["Profile", "/profile"], ["Settings", "/settings"]],
  retailer: [["Dashboard", "/retailer"], ["Browse Produce", "/retailer/browse"], ["My Orders", "/retailer/orders"], ["Chat", "/chat"],  ["Farm Map", "/map"], ["Profile", "/profile"], ["Settings", "/settings"]],
  admin: [["Dashboard", "/admin"], ["Orders", "/orders"], ["Surplus", "/surplus"], ["Profile", "/profile"], ["Settings", "/settings"]],
};
const DEF: Record<Role, [string, string]> = { farmer: ["Farmer", "Green Farm"], retailer: ["Retailer", "Fresh Mart"], admin: ["Admin", "FarmLink"] };
export default function Shell({ role, title, sub, action, children }: { role: Role; title: string; sub?: string; action?: React.ReactNode; children: React.ReactNode }) {
  const { t } = usePrefs(); const { notes, markRead } = useStore(); const path = usePathname();
  const [av, setAv] = useState(""); const [open, setOpen] = useState(false); const [me, setMe] = useState<[string, string]>(DEF[role]); const unread = notes.filter(n => !n.read).length;
  useEffect(()=>{ setAv(localStorage.getItem("ft_avatar") ?? ""); },[]);
  const active = (h: string) => path === h || (h !== `/${role}` && path.startsWith(h + "/")) || (h === "/retailer" && /^\/retailer\/(produce|request)/.test(path)) || (h === "/farmer/stock" && path === "/farmer/listing");
  const out = () => { api("/logout", { method: "POST" }).catch(() => {}); if (localStorage.getItem("ft_token")) { localStorage.removeItem("ft_avatar"); localStorage.removeItem("ft_profile"); } localStorage.removeItem("ft_token"); window.location.assign("/login"); };
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-side text-white md:sticky md:top-0 md:flex md:h-screen md:w-56 md:shrink-0 md:flex-col">
        <div className="p-4"><Link href={`/${role}`}><Logo light /></Link></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0" aria-label="Main">
          {nav[role].map(([n, href]) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium ${active(href) ? "bg-white/20" : "hover:bg-white/10"}`}>{ic[n]}{t(n)}</Link>)}
        </nav>
        <button onClick={out} className="mx-3 mb-4 hidden items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/10 md:mt-auto md:flex"><LogOut size={18} />Logout</button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="relative flex items-center justify-end gap-4 border-b border-black/10 bg-surface px-6 py-3">
          <button className="relative rounded-lg p-2 hover:bg-mint" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => setOpen(!open)}><Bell size={20} />{unread > 0 && <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-xs text-white">{unread}</span>}</button>
          {open && <div className="absolute right-6 top-14 z-30 w-80 rounded-xl bg-surface p-3 shadow-xl ring-1 ring-black/10"><div className="mb-2 flex items-center justify-between"><b>Notifications</b><button onClick={markRead} className="text-xs text-leaf underline">Mark all read</button></div>
            <ul className="max-h-72 space-y-2 overflow-y-auto text-sm">{notes.length === 0 && <li className="py-4 text-center text-ink/60">You are all caught up.</li>}{notes.map(n => <li key={n.id}  onClick={() => window.location.href='/retailer/orders'} style={{cursor:'pointer'}} className= {`rounded-lg p-2 ${n.read ? "" : "bg-mint"}`}>{n.text}</li>)}</ul></div>}
          <div className="text-right text-sm leading-tight"><p className="text-ink/70">Hello, {me[0]}</p><p className="font-semibold">{me[1]}</p></div>
          <Link href="/profile" aria-label="Profile">{av ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={av} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-leaf font-bold text-white">{me[0][0]}</span>}</Link>
        </header>
        <main className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">{t(title)}</h1>{sub && <p className="text-ink/70">{t(sub)}</p>}</div>{action}</div>
          {children}
        </main>
      </div>
    </div>
  );
}
