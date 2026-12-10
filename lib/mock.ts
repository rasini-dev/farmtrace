export const img = { hero: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200", carrots: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400", tomatoes: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400", field: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600", market: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1600", farm: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1600" };
export const harvest = [40, 55, 48, 60, 52, 70, 66, 88, 95, 90];
export const orders = [
  { id: "ORD-1024", customer: "GreenLeaf Store", product: "Organic Tomatoes", qty: 40, price: 4.2, status: "Pending" },
  { id: "ORD-1023", customer: "FreshMart Co", product: "Lettuce Mix", qty: 25, price: 3, status: "Shipped" },
  { id: "ORD-1022", customer: "Local Grocers", product: "Carrots", qty: 60, price: 2.5, status: "Delivered" },
];
export const farms = [
  { farm: "Sunny Valley Farms", product: "Organic Carrots", price: 2.5, unit: "kg", stock: 120, km: 5, pos: [7.2906, 80.6337] as [number, number], photo: img.carrots },
  { farm: "GreenLeaf Farm", product: "Cherry Tomatoes", price: 4.2, unit: "kg", stock: 80, km: 3, pos: [7.0997, 80.5617] as [number, number], photo: img.tomatoes },
  { farm: "Hilltop Farms", product: "Yukon Potatoes", price: 1.9, unit: "kg", stock: 200, km: 10, pos: [6.9497, 80.7891] as [number, number], photo: img.hero },
];
export const users = [
  { name: "James Lee", role: "Farmer", joined: "2026-09-02", status: "Active" },
  { name: "Sarah Kim", role: "Retailer", joined: "2026-08-15", status: "Pending" },
  { name: "David Park", role: "Farmer", joined: "2026-07-22", status: "Suspended" },
];
export const shipments: Record<string, { product: string; qty: number; farm: string; retailer: string; batch: string; step: number; eta: string; from: [number, number]; to: [number, number] }> = {
  "TRK-88412": { product: "Organic Carrots", qty: 40, farm: "Sunny Valley Farms (Kandy)", retailer: "GreenLeaf Store (Colombo)", batch: "BT-884", step: 3, eta: "4:30 PM", from: [7.2906, 80.6337], to: [6.9271, 79.8612] },
  "TRK-10001": { product: "Cherry Tomatoes", qty: 25, farm: "Hilltop Farms (Nuwara Eliya)", retailer: "FreshMart Co (Kandy)", batch: "BT-101", step: 1, eta: "Tomorrow 9:00 AM", from: [6.9497, 80.7891], to: [7.2906, 80.6337] },
};
export const bgImage = (u: string) => ({ backgroundColor: "#0f3d22", backgroundImage: `linear-gradient(90deg,rgba(15,61,34,.88),rgba(15,61,34,.45)),url(${u})`, backgroundSize: "cover", backgroundPosition: "center" });
const em: Record<string, string> = { carrot: "🥕", tomato: "🍅", lettuce: "🥬", potato: "🥔", pepper: "🫑", beet: "🟣", cabbage: "🥬", cauliflower: "🥦", broccoli: "🥦", cucumber: "🥒", brinjal: "🍆", bean: "🫘", pumpkin: "🎃", okra: "🌿", leek: "🌱", onion: "🧅", spinach: "🥬", corn: "🌽", gourd: "🥒", radish: "🌸" };
export const emojiFor = (n: string) => Object.entries(em).find(([k]) => n.toLowerCase().includes(k))?.[1] ?? "🥬";
export const rs = (n: number) => "Rs. " + Math.round(n).toLocaleString("en-US");
export const when = (t: number) => { const d = new Date(t), tm = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); return d.toDateString() === new Date().toDateString() ? `Today, ${tm}` : `${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${tm}`; };
export const catOf = (n: string) => /spinach|lettuce|cabbage|leek/i.test(n) ? "Leafy Greens" : /carrot|beet|radish|potato|onion/i.test(n) ? "Root Vegetables" : /tomato|brinjal|cucumber|pumpkin|pepper|gourd|okra|corn/i.test(n) ? "Fruits" : "Others";
export const DISTRICTS: Record<string, [number, number]> = { Colombo: [6.9271, 79.8612], Gampaha: [7.0873, 79.9925], Kalutara: [6.5854, 79.9607], Kandy: [7.2906, 80.6337], Matale: [7.4675, 80.6234], "Nuwara Eliya": [6.9497, 80.7891], Galle: [6.0535, 80.221], Matara: [5.9549, 80.555], Kurunegala: [7.4863, 80.3647], Anuradhapura: [8.3114, 80.4037], Jaffna: [9.6615, 80.0255], Badulla: [6.9934, 81.055] };
export const FARM_BANK: Record<string, string> = { "Green Farm": "Bank of Ceylon · A/C 0012345678 · Nimal Perera (demo)", "Sunny Valley Farms": "People's Bank · A/C 0098765432 · Kamal Silva (demo)", "Hilltop Farms": "Sampath Bank · A/C 0045678123 · Sunil Fernando (demo)" };
