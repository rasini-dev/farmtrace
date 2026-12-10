"use client";
import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import Shell from "@/components/Shell";
import { Badge, Card } from "@/components/ui";
import { api } from "@/lib/api";
import { trust } from "@/lib/match";
import { rs, when } from "@/lib/mock";
import { downloadPdf } from "@/lib/pdf";
import { useRole } from "@/lib/prefs";
import { DEMO_FARM, useStore } from "@/lib/store";
type Who = "farmer" | "retailer"; type Msg = { from: Who; text: string; at: number }; type Partner = { id: number; name: string; business_name?: string | null; role: string }; type LM = { id: number; sender_id: number; body: string; created_at: string }; type M = { mine: boolean; text: string; at: number };
const KEY = "ft_chat"; const TABS = ["Order History", "Invoices", "Reviews"] as const;
// Live mode: messages go through the API and refresh every 4 seconds. Demo mode: tabs sync through localStorage.
export default function Chat() {
  const role = useRole(); const s = useStore(); const live = s.live; const [me, setMe] = useState<Who>("farmer"); const [msgs, setMsgs] = useState<Msg[]>([]); const [text, setText] = useState(""); const [tab, setTab] = useState<(typeof TABS)[number]>("Order History"); const end = useRef<HTMLDivElement>(null);
  const toRef = useRef(0); const [ws, setWs] = useState(false); const [partners, setPartners] = useState<Partner[]>([]); const [to, setTo] = useState(0); const [lm, setLm] = useState<LM[]>([]); toRef.current = to; const [myId, setMyId] = useState(0);
  const load = () => { try { setMsgs(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { setMsgs([]); } };
  useEffect(() => { load(); const h = (e: StorageEvent) => { if (e.key === KEY) load(); }; window.addEventListener("storage", h); try { setMyId(JSON.parse(localStorage.getItem("ft_profile") ?? "{}").id ?? 0); } catch {} return () => window.removeEventListener("storage", h); }, []);
  useEffect(() => { if (role !== "admin") setMe(role); }, [role]);
  useEffect(() => {
    if (!live) return; const q = new URLSearchParams(location.search), w = +(q.get("with") ?? 0), nm = q.get("name") ?? "";
    api<Partner[]>("/chat/partners").then(p => { const list = w && !p.some(x => x.id === w) ? [...p, { id: w, name: nm || "New chat", role: "" }] : p; setPartners(list); setTo(w || list[0]?.id || 0); }).catch(() => {});
  }, [live]);
  useEffect(() => { if (!live || !to) return; const f = () => api<LM[]>(`/messages/${to}`).then(setLm).catch(() => {}); f(); const t = setInterval(f, ws ? 20000 : 4000); return () => clearInterval(t); }, [live, to, ws]);
  // Real-time: Laravel Reverb over WebSocket when the NEXT_PUBLIC_REVERB_* settings exist. Otherwise polling above keeps chat working.
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_REVERB_KEY; if (!live || !myId || !key) return; let stop = () => {}; let dead = false;
    (async () => {
      const [{ default: Echo }, { default: Pusher }] = await Promise.all([import("laravel-echo"), import("pusher-js")]); if (dead) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).Pusher = Pusher; const scheme = process.env.NEXT_PUBLIC_REVERB_SCHEME ?? "http", port = Number(process.env.NEXT_PUBLIC_REVERB_PORT ?? 8080);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const echo: any = new Echo({ broadcaster: "reverb", key, wsHost: process.env.NEXT_PUBLIC_REVERB_HOST ?? "localhost", wsPort: port, wssPort: port, forceTLS: scheme === "https", enabledTransports: ["ws", "wss"], authEndpoint: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"}/broadcasting/auth`, auth: { headers: { Authorization: `Bearer ${localStorage.getItem("ft_token")}`, Accept: "application/json" } } } as never);
      echo.private(`chat.${myId}`).listen(".message.sent", (m: LM & { receiver_id: number }) => {
        const other = m.sender_id === myId ? m.receiver_id : m.sender_id;
        setLm(prev => other === toRef.current && !prev.some(x => x.id === m.id) ? [...prev, m] : prev);
        setPartners(p => p.some(x => x.id === other) ? p : [...p, { id: other, name: "New chat", role: "" }]);
      });
      setWs(true); stop = () => { echo.leave(`chat.${myId}`); echo.disconnect(); };
    })().catch(() => {});
    return () => { dead = true; stop(); setWs(false); };
  }, [live, myId]);
  const list: M[] = live ? lm.map(m => ({ mine: m.sender_id === myId, text: m.body, at: Date.parse(m.created_at) })) : msgs.map(m => ({ mine: m.from === me, text: m.text, at: m.at }));
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [list.length]);
  async function send(e: React.FormEvent) {
    e.preventDefault(); const t = text.trim(); if (!t) return;
    if (live) { if (!to) return; try { await api("/messages", { method: "POST", body: JSON.stringify({ receiver_id: to, body: t }) }); setText(""); setLm(await api<LM[]>(`/messages/${to}`)); } catch (x) { s.notify((x as Error).message); } return; }
    const n = [...msgs, { from: me, text: t, at: Date.now() }]; localStorage.setItem(KEY, JSON.stringify(n)); setMsgs(n); setText("");
  }
  const who = partners.find(p => p.id === to); const orders = s.mine(role), done = orders.filter(o => o.status === "Delivered"), tr = trust(DEMO_FARM, s.orders);
  const inv = (o: (typeof orders)[number]) => downloadPdf(`Invoice ${o.id} | Farm: ${o.farm || "-"} | Batch: ${o.batch || "-"} | Payment: ${o.payMethod} (${o.payStatus})`, [[o.product, `${o.qty} kg`, `Rs. ${o.price}`, `Rs. ${o.qty * o.price}`]], ["Product", "Quantity", "Unit price", "Total"], `invoice-${o.id}.pdf`);
  return (
    <Shell role={role} title="Chat & Records" sub="Talk to your trading partner and keep your order records.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Chat with {live ? who?.business_name || who?.name || "…" : me === "farmer" ? "Retailer" : "Farmer"}{live && <span className="ml-2 text-xs font-normal text-ink/60">{ws ? "● real-time" : "● refreshing"}</span>}</h2>
          {live ? partners.length > 0 && <select aria-label="Chat partner" value={to} onChange={e => setTo(+e.target.value)} className="rounded-lg border border-black/10 px-2 py-1 text-sm">{partners.map(p => <option key={p.id} value={p.id}>{p.business_name || p.name}</option>)}</select>
            : <span className="flex items-center gap-1 text-xs">Chatting as {(["farmer", "retailer"] as Who[]).map(x => <button key={x} aria-pressed={me === x} onClick={() => setMe(x)} className={`rounded-full px-2.5 py-1 ${me === x ? "bg-leaf text-white" : "bg-mint"}`}>{x}</button>)}</span>}</div>
          <div role="log" aria-live="polite" className="h-80 space-y-2 overflow-y-auto rounded-lg bg-mint/40 p-3">{list.length === 0 && <p className="py-10 text-center text-sm text-ink/60">{live ? (partners.length ? "No messages yet. Say hello." : "No chats yet. Open a product or an order and tap Chat.") : "No messages yet. Open this page in a second tab as the other role to try it."}</p>}
            {list.map((m, i) => <div key={m.at + "-" + i} className={`flex ${m.mine ? "justify-end" : ""}`}><div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${m.mine ? "bg-green-200 text-green-950" : "bg-surface ring-1 ring-black/10"}`}>{m.text}<p className="text-right text-[10px] opacity-60" suppressHydrationWarning>{new Date(m.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p></div></div>)}<div ref={end} /></div>
          <form onSubmit={send} className="mt-3 flex gap-2"><input aria-label="Message" required maxLength={1000} value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..." className="flex-1 rounded-lg border border-black/10 px-3 py-2" /><button className="rounded-lg bg-leaf px-5 font-semibold text-white">Send</button></form></Card>
        <Card><div role="tablist" className="mb-3 flex gap-5 border-b border-black/10">{TABS.map(t => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`-mb-px border-b-2 pb-2 text-sm font-medium ${tab === t ? "border-orange text-orange" : "border-transparent text-ink/70"}`}>{t}</button>)}</div>
          {tab === "Order History" && <ul className="space-y-2">{orders.length === 0 && <li className="py-6 text-center text-ink/60">No orders yet.</li>}{orders.slice(0, 8).map(o => <li key={o.id} className="flex items-center justify-between rounded-lg p-3 text-sm ring-1 ring-black/10"><span><b>#{o.id}</b><br /><span className="text-xs text-ink/60" suppressHydrationWarning>{when(o.at)}</span></span><span className="flex items-center gap-3">{rs(o.qty * o.price)}<Badge s={o.status} /></span></li>)}</ul>}
          {tab === "Invoices" && <ul className="space-y-2">{done.length === 0 && <li className="py-6 text-center text-ink/60">Invoices appear after delivery.</li>}{done.map(o => <li key={o.id} className="flex items-center justify-between rounded-lg p-3 text-sm ring-1 ring-black/10"><span>#{o.id} · {rs(o.qty * o.price)}</span><button onClick={() => inv(o)} className="rounded-lg border border-red-600 px-3 py-1 text-red-700">Download Invoice</button></li>)}</ul>}
          {tab === "Reviews" && <div>{role !== "retailer" && <p className="mb-3"><b>Your Trust Rating</b><br /><span className="text-2xl font-bold">{tr.n ? tr.avg.toFixed(1) : "New"}</span> <span className="text-amber-500">{"★".repeat(Math.round(tr.avg))}</span> <span className="text-sm text-ink/60">({tr.n} reviews)</span></p>}
            <ul className="space-y-2">{done.length === 0 && <li className="py-4 text-center text-ink/60">Reviews appear after delivery.</li>}{done.map(o => <li key={o.id} className="flex items-center justify-between rounded-lg p-3 text-sm ring-1 ring-black/10"><span>#{o.id} · {o.farm}</span>{o.rating ? <span className="text-amber-500">{"★".repeat(o.rating)}</span> : role === "retailer" ? <span role="group" aria-label="Rate this farm" className="flex">{[1, 2, 3, 4, 5].map(k => <button key={k} aria-label={`${k} stars`} onClick={() => s.rateOrder(o.id, k)} className="text-amber-500"><Star size={18} /></button>)}</span> : <span className="text-ink/50">Not rated</span>}</li>)}</ul></div>}</Card>
      </div>
    </Shell>
  );
}
