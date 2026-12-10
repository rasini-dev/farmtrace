import type { Order, Product } from "./store";
import { DISTRICTS } from "./mock";
export type LL = [number, number];
export const POS: Record<string, LL> = { "Sunny Valley Farms": [7.2906, 80.6337], "GreenLeaf Farm": [7.0997, 80.5617], "Hilltop Farms": [6.9497, 80.7891], "Green Farm": [7.12, 80.45] };
export const SHOP: LL = [6.9271, 79.8612]; // demo retailer location (Colombo). Backend will use the retailer's saved address.
const history: Record<string, [number, number]> = { "Sunny Valley Farms": [4.6, 23], "GreenLeaf Farm": [4.2, 11], "Hilltop Farms": [4.8, 31], "Green Farm": [4.8, 120] }; // demo ratings: [average, count]
export const km = (a: LL, b: LL) => { const r = (x: number) => (x * Math.PI) / 180, h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
/** Trust rating = demo history + ratings retailers gave on delivered orders. */
export function trust(farm: string, orders: Order[]) {
  const [a, c] = history[farm] ?? [0, 0]; let sum = a * c, n = c;
  for (const o of orders) if (o.farm === farm && o.rating > 0) { sum += o.rating; n++; }
  return { avg: n ? sum / n : 0, n };
}
export type Prio = "balanced" | "price" | "distance" | "rating" | "fresh";
export type BuyPrefs = { priority: Prio; organicOnly: boolean; favourites: string[] };
export const DEFAULT_PREFS: BuyPrefs = { priority: "balanced", organicOnly: false, favourites: [] };
const W: Record<Prio, number[]> = { balanced: [0.35, 0.25, 0.25, 0.15, 0], price: [0.6, 0.1, 0.2, 0.1, 0], distance: [0.2, 0.6, 0.15, 0.05, 0], rating: [0.2, 0.1, 0.6, 0.1, 0], fresh: [0.2, 0.1, 0.2, 0, 0.5] }; // price, distance, trust, stock cover, freshness
export type Match = { p: Product; km: number | null; avg: number; n: number; full: boolean; score: number; why: string[]; tied: boolean; fav: boolean };
/** Transparent rule-based ranking using the retailer's own preferences. Ties (same price, can supply it all) are flagged so the retailer decides. */
export function match(veg: string, qty: number, products: Product[], orders: Order[], prefs: BuyPrefs = DEFAULT_PREFS, usedBefore: string[] = [], from: LL = SHOP): Match[] {
  const list = products.filter(p => p.stock > 0 && p.name.toLowerCase() === veg.trim().toLowerCase() && (!prefs.organicOnly || p.fert === "Organic"));
  if (!list.length) return [];
  const prices = list.map(p => p.price), minP = Math.min(...prices), maxP = Math.max(...prices);
  const ds = list.map(p => { const pos: LL | undefined = p.lat ? [p.lat, p.lng] : POS[p.farm]; return pos ? km(from, pos) : null; }); const known = ds.filter((d): d is number => d !== null); const minD = Math.min(...known), maxD = Math.max(...known), w = W[prefs.priority];
  const out = list.map((p, i) => {
    const t = trust(p.farm, orders), d = ds[i], why: string[] = [], fav = prefs.favourites.includes(p.farm), used = usedBefore.includes(p.farm);
    const age = p.harvest ? Math.max(0, Math.floor((Date.now() - Date.parse(p.harvest)) / 864e5)) : 5;
    const sp = maxP === minP ? 1 : 1 - (p.price - minP) / (maxP - minP), sd = d === null || maxD === minD ? 0.5 : 1 - (d - minD) / (maxD - minD), st = t.n ? t.avg / 5 : 0.5, sc = Math.min(1, p.stock / Math.max(qty, 1)), sf = 1 - Math.min(age, 10) / 10;
    if (fav) why.push("Your favourite"); if (used) why.push("You bought from them before"); if (p.price === minP && list.length > 1) why.push("Lowest price"); if (d !== null && d === minD && known.length > 1) why.push("Nearest"); if (t.n && t.avg >= 4.5) why.push("Top rated"); if (p.fert === "Organic") why.push("Organic"); if (p.stock >= qty) why.push("Can supply all");
    return { p, km: d, avg: t.avg, n: t.n, full: p.stock >= qty, why, fav, tied: false, age, score: Math.min(100, Math.round((w[0] * sp + w[1] * sd + w[2] * st + w[3] * sc + w[4] * sf) * 100 + (fav ? 10 : 0) + (used ? 4 : 0))) };
  }).sort((a, b) => b.score - a.score || +b.fav - +a.fav || b.avg - a.avg || (a.km ?? 1e9) - (b.km ?? 1e9) || a.age - b.age);
  const top = out[0];
  return out.map(({ age, ...m }) => ({ ...m, tied: out.length > 1 && m.full && top.full && m.p.price === top.p.price && Math.abs(m.score - top.score) <= 5 }));
}
/** Retailer location: the district chosen at registration, otherwise Colombo. */
export function homePos(): LL { try { const a = JSON.parse(localStorage.getItem("ft_profile") ?? "{}").address as string | undefined; return (a ? DISTRICTS[a] : undefined) ?? SHOP; } catch { return SHOP; } }
