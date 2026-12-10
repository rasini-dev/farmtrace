"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { img, users as seedUsers } from "./mock";
import type { Role } from "./prefs";
export type Product = { id: string; name: string; farm: string; farmer: string; price: number; stock: number; photo: string; batch: string; harvest: string; fert: string; farmerId: number; lat: number; lng: number };
export type Batch = { id: string; veg: string; qty: number; date: string; farm: string; fert: string; fertDate: string };
export type Order = { id: string; dbId: number; customer: string; product: string; qty: number; price: number; status: string; at: number; pid: string; reqId: string; farm: string; batch: string; transport: string; rating: number; payMethod: string; payStatus: string; payRef: string; dispute: string; disputeNote: string; farmerId: number; retailerId: number; bank: string };
export type Note = { id: number; text: string; at: number; read: boolean };
export type AdminUser = { id: number; name: string; role: string; joined: string; status: string };
export type SupplyRequest = { id: string; retailer: string; veg: string; qty: number; needBy: string; at: number };
export type Audit = { id: number; text: string; at: number };
export type SurplusItem = { id: number; product: string; kg: number; days: number; price: number; farm: string; claimedBy: number };
export type ListingIn = { name: string; qty: number; price: number; fert: string; harvest: string; photo: string };
export const ACTIVE = ["Pending", "Accepted", "Shipped"];
export const DEMO_FARM = "Green Farm", DEMO_SHOP = "Fresh Mart";
export const FARMERS: Record<string, string> = { "Green Farm": "Nimal Perera", "Sunny Valley Farms": "Kamal Silva", "Hilltop Farms": "Sunil Fernando", "Valley Growers": "Ruwan Jayasinghe", "GreenLeaf Farm": "Saman Kumara", "Green Valley Farm": "Anura Bandara", "Fresh Roots Cooperative": "Lalith Dissanayake" };
const raw: [string, string, number, number, string][] = [["Tomato", "Green Farm", 120, 50, img.tomatoes], ["Carrot", "Green Farm", 100, 30, img.carrots], ["Beans", "Green Farm", 90, 40, ""], ["Brinjal", "Green Farm", 110, 25, ""],
  ["Tomato", "Hilltop Farms", 125, 40, img.tomatoes], ["Tomato", "Valley Growers", 115, 60, img.tomatoes], ["Carrot", "Sunny Valley Farms", 95, 80, img.carrots], ["Carrot", "Valley Growers", 105, 50, img.carrots], ["Beans", "Sunny Valley Farms", 95, 65, ""],
  ["Cabbage", "Hilltop Farms", 130, 150, ""], ["Cauliflower", "Sunny Valley Farms", 250, 60, ""], ["Broccoli", "GreenLeaf Farm", 480, 55, ""], ["Cucumber", "Fresh Roots Cooperative", 140, 110, ""], ["Pumpkin", "Hilltop Farms", 110, 180, ""],
  ["Okra", "Green Valley Farm", 300, 45, ""], ["Leeks", "Hilltop Farms", 260, 50, ""], ["Red Onions", "Valley Growers", 220, 220, ""], ["Spinach", "Fresh Roots Cooperative", 150, 40, ""], ["Sweet Corn", "GreenLeaf Farm", 160, 100, ""],
  ["Bitter Gourd", "Green Valley Farm", 280, 55, ""], ["Radish", "Sunny Valley Farms", 120, 60, ""], ["Potatoes", "Hilltop Farms", 190, 200, ""], ["Bell Peppers", "Valley Growers", 520, 45, ""], ["Beetroot", "Green Valley Farm", 200, 90, ""]];
const products: Product[] = raw.map(([name, farm, price, stock, photo], i) => ({ id: `P${i + 1}`, name, farm, farmer: FARMERS[farm] ?? "", farmerId: 0, lat: 0, lng: 0, price, stock, photo, batch: `BATCH-20261128-${String(i + 1).padStart(3, "0")}`, harvest: "2026-11-28", fert: i % 4 === 3 ? "Mixed" : "Organic" }));
const day = (d: number, h: number, m: number) => { const t = new Date(); t.setDate(t.getDate() - d); t.setHours(h, m, 0, 0); return t.getTime(); };
const mk = (i: number, id: string, customer: string, n: string, qty: number, status: string, at: number, transport = "", pm = "Cash on Delivery", ps = "Unpaid"): Order => { const p = products.find(x => x.name === n && x.farm === DEMO_FARM)!; return { id, dbId: i, customer, product: n, qty, price: p.price, status, at, pid: p.id, reqId: "", farm: p.farm, batch: p.batch, transport, rating: 0, payMethod: pm, payStatus: ps, payRef: "", dispute: "", disputeNote: "", farmerId: 0, retailerId: 0, bank: "" }; };
const seed = {
  products,
  batches: products.map(p => ({ id: p.batch, veg: p.name, qty: p.stock, date: p.harvest, farm: p.farm, fert: p.fert, fertDate: p.harvest })) as Batch[],
  orders: [mk(0, "ORD-20261130", "Fresh Mart (Kottawa)", "Carrot", 10, "Pending", day(0, 10, 30)), mk(1, "ORD-20261131", "Green Shop (Maharagama)", "Beans", 15, "Pending", day(0, 9, 45)), mk(2, "ORD-20261129", "Retail Mart (Kottawa)", "Brinjal", 20, "Accepted", day(1, 16, 10), "", "Bank Transfer", "Unpaid"),
    mk(3, "ORD-20261128", "Fresh Mart", "Carrot", 10, "Shipped", day(2, 10, 30), "Sameera · 077 123 4567 · WP-CAB-4521 · ETA 2:00 PM"), mk(4, "ORD-20261120", "Fresh Mart", "Carrot", 12, "Delivered", day(9, 11, 0), "", "Cash on Delivery", "Paid"), mk(5, "ORD-20261115", "Fresh Mart", "Tomato", 8, "Delivered", day(14, 9, 15), "", "Cash on Delivery", "Paid")],
  users: seedUsers.map((u, i) => ({ id: i + 1, ...u })) as AdminUser[], notes: [] as Note[], requests: [] as SupplyRequest[], audit: [] as Audit[],
  surplus: [{ id: 1, product: "Tomato", kg: 18, days: 1, price: 90, farm: "Hilltop Farms", claimedBy: 0 }, { id: 2, product: "Beans", kg: 12, days: 2, price: 60, farm: "Green Farm", claimedBy: 0 }, { id: 3, product: "Brinjal", kg: 30, days: 4, price: 80, farm: "Green Farm", claimedBy: 0 }] as SurplusItem[],
};
type Data = typeof seed;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = Record<string, any>;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const mapProduct = (p: Raw): Product => ({ id: String(p.id), name: p.name, farm: p.farm ?? "", farmer: p.farmer_name ?? "", price: Number(p.price), stock: p.stock, photo: p.photo_url ?? "", batch: p.batch_code ?? "", harvest: String(p.harvested_on ?? p.created_at ?? "").slice(0, 10), fert: p.fertilizer ?? "", farmerId: p.farmer_id ?? 0, lat: Number(p.farm_lat ?? 0), lng: Number(p.farm_lng ?? 0) });
const mapOrder = (o: Raw): Order => ({ id: o.code ?? `ORD-${o.id}`, dbId: o.id, customer: o.retailer?.business_name ?? o.retailer?.name ?? "", product: o.product?.name ?? "", qty: o.quantity_kg, price: Number(o.unit_price), status: o.status, at: Date.parse(o.created_at), pid: String(o.product_id), reqId: o.request_code ?? "", farm: o.farmer?.business_name ?? o.farmer?.name ?? "", batch: o.batch_code ?? "", transport: o.driver_name ? [o.driver_name, o.driver_phone, o.vehicle_no, `ETA ${o.eta}`].join(" · ") : "", rating: o.rating ?? 0, payMethod: o.payment_method ?? "Cash on Delivery", payStatus: o.payment_status ?? "Unpaid", payRef: o.payment_ref ?? "", dispute: o.dispute_status ?? "", disputeNote: o.dispute_note ?? "", farmerId: o.farmer_id ?? o.farmer?.id ?? 0, retailerId: o.retailer_id ?? o.retailer?.id ?? 0, bank: o.farmer?.bank_details ?? "" });
const mapBatch = (b: Raw): Batch => ({ id: b.code, veg: b.veg, qty: b.quantity_kg, date: String(b.harvested_on).slice(0, 10), farm: "", fert: b.fertilizer ?? "", fertDate: String(b.harvested_on).slice(0, 10) });
const mapUser = (u: Raw): AdminUser => ({ id: u.id, name: u.name, role: cap(u.role), joined: String(u.created_at).slice(0, 10), status: u.status });
const mapSurplus = (s: Raw): SurplusItem => ({ id: s.id, product: s.product_name, kg: s.quantity_kg, days: s.days_left, price: Number(s.price), farm: s.farmer?.business_name ?? s.farmer?.name ?? "", claimedBy: s.claimed_by ?? 0 });
const biz = () => { try { return JSON.parse(localStorage.getItem("ft_profile") ?? "{}").business as string | undefined; } catch { return undefined; } };
type S = Data & { ready: boolean; live: boolean; mine: (r: Role) => Order[]; myProducts: () => Product[]; nextBatch: (harvest: string) => string; saveListing: (id: string | null, v: ListingIn) => Promise<boolean>; removeListing: (id: string) => void;
  placeRequest: (veg: string, qty: number, needBy: string, parts: { p: Product; qty: number }[], payMethod: string) => Promise<boolean>; shipOrder: (id: string, transport: string) => void; rateOrder: (id: string, stars: number) => void;
  setOrderStatus: (id: string, status: string) => void; setUserStatus: (id: number, status: string) => void; notify: (text: string) => void; markRead: () => void; reset: () => void;
  submitPayRef: (id: string, ref: string) => void; confirmPaid: (id: string) => void; openDispute: (id: string, note: string) => void; resolveDispute: (id: string, res: string) => void; cancelOrder: (id: string, why: string) => void; adminRemoveListing: (id: string, why: string) => void; announce: (text: string) => void; postSurplus: (v: { product: string; kg: number; days: number; price: number }) => Promise<boolean>; claimSurplus: (id: number) => void };
const Ctx = createContext<S | null>(null);
export const useStore = () => { const c = useContext(Ctx); if (!c) throw new Error("Store missing"); return c; };
// Live mode (login token present): data comes from the Laravel API. Demo mode: data lives in this browser.
export function Store({ children }: { children: React.ReactNode }) {
  const [d, setD] = useState<Data>(seed); const [ready, setReady] = useState(false); const [live, setLive] = useState(false); const [toasts, setT] = useState<{ id: number; text: string }[]>([]);
  const toast = useCallback((text: string) => { const id = Date.now() + Math.random(); setT(t => [...t, { id, text }]); setTimeout(() => setT(t => t.filter(y => y.id !== id)), 3500); }, []);
  const load = useCallback(async () => {
    const role = localStorage.getItem("ft_role"); const none = Promise.resolve([] as Raw[]);
    try {
      const [products, orders, alerts, batches, users, audit, sur] = await Promise.all([api<Raw[]>("/products"), api<Raw[]>("/orders"), api<Raw[]>("/alerts"), role === "farmer" || role === "admin" ? api<Raw[]>("/batches") : none, role === "admin" ? api<Raw[]>("/admin/users") : none, role === "admin" ? api<Raw[]>("/admin/audit") : none, api<Raw[]>("/surplus")]);
      setD(x => ({ ...x, products: products.map(mapProduct), orders: orders.map(mapOrder), batches: batches.map(mapBatch), users: role === "admin" ? users.map(mapUser) : x.users, audit: role === "admin" ? audit.map(a => ({ id: a.id, text: a.text, at: Date.parse(a.created_at) })) : x.audit, surplus: sur.map(mapSurplus), notes: alerts.map(a => ({ id: a.id, text: a.text, at: Date.parse(a.created_at), read: !!a.read_at })) }));
    } catch (e) {
      const m = (e as Error).message;
      if (m === "Unauthenticated.") { localStorage.removeItem("ft_token"); window.location.assign("/login"); return; }
      toast(m === "Failed to fetch" || m.startsWith("NetworkError") ? "Cannot reach the server. Is `php artisan serve` running?" : m);
    }
  }, [toast]);
  useEffect(() => {
    if (localStorage.getItem("ft_token")) { setLive(true); load().finally(() => setReady(true)); const t = setInterval(load, 20000); return () => clearInterval(t); }
    try { const v = localStorage.getItem("ft_store4"); if (v) setD({ ...seed, ...JSON.parse(v) }); } catch {}
    setReady(true);
  }, [load]);
  useEffect(() => { if (!ready || live) return; try { localStorage.setItem("ft_store4", JSON.stringify(d)); } catch { /* storage full */ } }, [d, ready, live]);
  const call = async (path: string, method: string, body?: unknown) => { try { const r = await api<Raw>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) }); await load(); return r ?? {}; } catch (e) { toast((e as Error).message); return null; } };
  const notify = (text: string) => { toast(text); if (!live) setD(x => ({ ...x, notes: [{ id: Date.now() + Math.random(), text, at: Date.now(), read: false }, ...x.notes].slice(0, 30) })); };
  const mine: S["mine"] = r => live || r === "admin" ? d.orders : r === "farmer" ? d.orders.filter(o => o.farm === DEMO_FARM) : d.orders.filter(o => o.customer.startsWith(DEMO_SHOP));
  const myProducts = () => live ? d.products.filter(p => !biz() || p.farm === biz()) : d.products.filter(p => p.farm === DEMO_FARM);
  const nextBatch = (h: string) => `BATCH-${h.replaceAll("-", "")}-${String(d.products.filter(p => p.harvest === h).length + 1).padStart(3, "0")}`;
  const saveListing: S["saveListing"] = async (id, v) => {
    if (live) { const r = id ? await call(`/products/${id}`, "PATCH", { name: v.name, price: v.price, stock: v.qty, fertilizer: v.fert, harvested_on: v.harvest }) : await call("/products", "POST", { name: v.name, price: v.price, stock: v.qty, photo: v.photo, fertilizer: v.fert, harvested_on: v.harvest }); if (r) toast(id ? "Listing updated" : `${v.name} listed`); return !!r; }
    if (id) { setD(x => ({ ...x, products: x.products.map(p => p.id === id ? { ...p, name: v.name, stock: v.qty, price: v.price, fert: v.fert, harvest: v.harvest, photo: v.photo || p.photo } : p) })); notify("Listing updated"); return true; }
    const batch = nextBatch(v.harvest);
    setD(x => ({ ...x, products: [{ id: `P${Date.now()}`, name: v.name, farm: DEMO_FARM, farmer: FARMERS[DEMO_FARM], farmerId: 0, lat: 0, lng: 0, price: v.price, stock: v.qty, photo: v.photo, batch, harvest: v.harvest, fert: v.fert }, ...x.products], batches: [{ id: batch, veg: v.name, qty: v.qty, date: v.harvest, farm: DEMO_FARM, fert: v.fert, fertDate: v.harvest }, ...x.batches] }));
    notify(`${v.name} listed with ${batch}`); return true;
  };
  const removeListing: S["removeListing"] = id => { if (live) { call(`/products/${id}`, "DELETE").then(r => r && toast("Listing deleted")); return; } setD(x => ({ ...x, products: x.products.filter(p => p.id !== id) })); notify("Listing deleted"); };
  const placeRequest: S["placeRequest"] = async (veg, qty, needBy, parts, payMethod) => {
    if (live) { const rid = `REQ-${Date.now().toString().slice(-6)}`; for (const x of parts) { if (!(await call("/orders", "POST", { product_id: Number(x.p.id), quantity_kg: x.qty, payment_method: payMethod, request_code: rid }))) return false; } toast(`Request sent to ${parts.length} farmer(s)`); return true; }
    const rid = `REQ-${1001 + d.requests.length}`, stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    setD(x => ({ ...x, requests: [{ id: rid, retailer: DEMO_SHOP, veg, qty, needBy, at: Date.now() }, ...x.requests], orders: [...parts.map((y, i) => ({ id: `ORD-${stamp}${i}${x.orders.length}`, dbId: x.orders.length + i, customer: DEMO_SHOP, product: y.p.name, qty: y.qty, price: y.p.price, status: "Pending", at: Date.now(), pid: y.p.id, reqId: rid, farm: y.p.farm, batch: y.p.batch, transport: "", rating: 0, payMethod, payStatus: "Unpaid", payRef: "", dispute: "", disputeNote: "", farmerId: 0, retailerId: 0, bank: "" })), ...x.orders] }));
    notify(`Request ${rid} sent to ${parts.length} farmer(s): ${qty} kg ${veg}`); return true;
  };
  const shipOrder: S["shipOrder"] = (id, transport) => {
    if (live) { const [dn, dp, vn, et] = transport.split(" · "); const o = d.orders.find(y => y.id === id); if (o) call(`/orders/${o.dbId}/status`, "PATCH", { status: "Shipped", driver_name: dn, driver_phone: dp, vehicle_no: vn, eta: (et ?? "").replace("ETA ", "") }).then(r => r && toast(`Order ${id} is now on delivery`)); return; }
    setD(x => ({ ...x, orders: x.orders.map(o => o.id === id ? { ...o, status: "Shipped", transport } : o) })); notify(`Order ${id} is on delivery`);
  };
  const rateOrder: S["rateOrder"] = (id, stars) => {
    if (live) { const o = d.orders.find(y => y.id === id); if (o) call(`/orders/${o.dbId}/rating`, "POST", { stars }).then(r => r && toast(`Thanks! You rated order ${id} ${stars}/5`)); return; }
    setD(x => ({ ...x, orders: x.orders.map(o => o.id === id && o.status === "Delivered" && !o.rating ? { ...o, rating: stars } : o) })); notify(`Thanks! You rated order ${id} ${stars}/5`);
  };
  const setOrderStatus: S["setOrderStatus"] = (id, status) => {
    if (live) { const o = d.orders.find(y => y.id === id); if (o) call(`/orders/${o.dbId}/status`, "PUT", { status }).then(r => r && toast(`Order ${id} is now ${status}`)); return; }
    setD(x => { const o = x.orders.find(y => y.id === id); const prods = status === "Accepted" && o?.pid ? x.products.map(p => p.id === o.pid ? { ...p, stock: Math.max(0, p.stock - o.qty) } : p) : x.products; return { ...x, products: prods, orders: x.orders.map(y => y.id === id ? { ...y, status } : y) }; });
    notify(`Order ${id} is now ${status}`);
  };
  const setUserStatus: S["setUserStatus"] = (id, status) => {
    if (live) { call(`/admin/users/${id}/status`, "PATCH", { status }).then(r => r && toast(`User is now ${status}`)); return; }
    setD(x => ({ ...x, users: x.users.map(u => u.id === id ? { ...u, status } : u) })); notify(`User is now ${status}`); log(`User ${d.users.find(u => u.id === id)?.name ?? id} set to ${status}`);
  };
  const markRead = () => { if (live) { api("/alerts/read", { method: "POST" }).then(load).catch(() => {}); return; } setD(x => ({ ...x, notes: x.notes.map(n => ({ ...n, read: true })) })); };
  const liveOrder = (id: string, suffix: string, body: unknown, ok: string, prefix = "/orders") => { const o = d.orders.find(y => y.id === id); if (o) call(`${prefix}/${o.dbId}/${suffix}`, "POST", body).then(r => r && toast(ok)); };
  const NA = () => toast("This needs the updated backend (next step).");
  const patchOrder = (id: string, f: Partial<Order>) => setD(x => ({ ...x, orders: x.orders.map(o => o.id === id ? { ...o, ...f } : o) }));
  const log = (text: string) => setD(x => ({ ...x, audit: [{ id: Date.now() + Math.random(), text, at: Date.now() }, ...x.audit].slice(0, 100) }));
  const submitPayRef: S["submitPayRef"] = (id, ref) => { if (live) return liveOrder(id, "payment-reference", { reference: ref }, "Payment reference sent"); patchOrder(id, { payRef: ref, payStatus: "Awaiting confirmation" }); notify(`Payment reference sent for ${id}`); };
  const confirmPaid: S["confirmPaid"] = id => { if (live) return liveOrder(id, "confirm-payment", {}, "Payment confirmed"); patchOrder(id, { payStatus: "Paid" }); notify(`Payment confirmed for ${id}`); };
  const openDispute: S["openDispute"] = (id, note) => { if (live) return liveOrder(id, "dispute", { note }, "Problem reported. The admin will review it."); patchOrder(id, { dispute: "Open", disputeNote: note }); notify(`Problem reported on ${id}. The admin will review it.`); };
  const resolveDispute: S["resolveDispute"] = (id, res) => { if (live) return liveOrder(id, "resolve", { resolution: res }, "Dispute resolved", "/admin/orders"); patchOrder(id, { dispute: "Resolved", disputeNote: res }); log(`Resolved dispute on ${id}: ${res}`); notify(`Dispute on ${id} resolved`); };
  const cancelOrder: S["cancelOrder"] = (id, why) => { if (live) return liveOrder(id, "cancel", { reason: why }, "Order cancelled", "/admin/orders"); setD(x => { const o = x.orders.find(y => y.id === id); const prods = o?.status === "Accepted" && o.pid ? x.products.map(p => p.id === o.pid ? { ...p, stock: p.stock + o.qty } : p) : x.products; return { ...x, products: prods, orders: x.orders.map(y => y.id === id ? { ...y, status: "Rejected" } : y) }; }); log(`Cancelled ${id}: ${why}`); notify(`Order ${id} cancelled`); };
  const adminRemoveListing: S["adminRemoveListing"] = (id, why) => { if (live) { call(`/admin/products/${id}`, "DELETE", { reason: why }).then(r => r && toast("Listing removed")); return; } const p = d.products.find(x => x.id === id); setD(x => ({ ...x, products: x.products.filter(y => y.id !== id) })); log(`Removed listing ${p?.name ?? id} (${p?.farm ?? ""}): ${why}`); notify("Listing removed"); };
  const announce: S["announce"] = text => { if (live) { call("/admin/announcements", "POST", { text }).then(r => r && toast("Announcement sent")); return; } log(`Announcement: ${text}`); notify(`Announcement: ${text}`); };
  const postSurplus: S["postSurplus"] = async v => {
    if (live) { const r = await call("/surplus", "POST", { product_name: v.product, quantity_kg: v.kg, days_left: v.days, price: v.price }); if (r) toast("Surplus posted"); return !!r; }
    setD(x => ({ ...x, surplus: [{ id: Date.now(), product: v.product, kg: v.kg, days: v.days, price: v.price, farm: DEMO_FARM, claimedBy: 0 }, ...x.surplus] })); notify(`Surplus ${v.product} posted`); return true;
  };
  const claimSurplus: S["claimSurplus"] = id => {
    if (live) { call(`/surplus/${id}/claim`, "POST").then(r => r && toast("Surplus claimed. The farmer has been alerted.")); return; }
    setD(x => ({ ...x, surplus: x.surplus.map(i => i.id === id ? { ...i, claimedBy: 1 } : i) })); notify("Surplus produce claimed. The farmer has been alerted.");
  };
  const reset = () => { localStorage.removeItem("ft_store4"); window.location.reload(); };
  return (
    <Ctx.Provider value={{ ready, live, ...d, mine, myProducts, nextBatch, saveListing, removeListing, placeRequest, shipOrder, rateOrder, setOrderStatus, setUserStatus, notify, markRead, reset, submitPayRef, confirmPaid, openDispute, resolveDispute, cancelOrder, adminRemoveListing, announce, postSurplus, claimSurplus }}>
      {children}
      <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 space-y-2">{toasts.map(t => <div key={t.id} className="fade-up max-w-xs rounded-lg bg-side px-4 py-3 text-sm text-white shadow-lg">{t.text}</div>)}</div>
    </Ctx.Provider>
  );
}
