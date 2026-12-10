"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Shell from "@/components/Shell";
import PhotoPicker from "@/components/PhotoPicker";
import { Card } from "@/components/ui";
import { useStore } from "@/lib/store";
const inp = "mt-1 w-full rounded-lg border border-black/10 px-3 py-2";
export default function Listing() {
  const s = useStore(); const r = useRouter(); const [id, setId] = useState<string | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: "", qty: "", price: "", fert: "Organic", harvest: new Date().toISOString().slice(0, 10), photo: "" });
  useEffect(() => { const x = new URLSearchParams(location.search).get("id"); const p = x ? s.products.find(y => y.id === x) : null; if (p) { setId(p.id); setF({ name: p.name, qty: String(p.stock), price: String(p.price), fert: p.fert || "Organic", harvest: p.harvest || f.harvest, photo: p.photo }); } }, [s.ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const names = Array.from(new Set(s.products.map(p => p.name))).sort(); const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!id && !f.photo) return setErr("Upload a photo of the vegetable.");
    setErr(""); setBusy(true); const ok = await s.saveListing(id, { name: f.name.trim(), qty: +f.qty, price: +f.price, fert: f.fert, harvest: f.harvest, photo: f.photo }); setBusy(false); if (ok) r.push("/farmer/stock");
  }
  return (
    <Shell role="farmer" title={id ? "Edit Vegetable Listing" : "Add Vegetable Listing"}>
      <Card><form onSubmit={save} className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div><PhotoPicker value={f.photo} onChange={v => setF({ ...f, photo: v })} onError={setErr} /></div>
        <div className="grid gap-3 sm:grid-cols-2"><p className="text-xs text-ink/60 sm:col-span-2">All fields are required.</p>
          <label className="text-sm font-medium sm:col-span-2">Crop Name<input required list="veg" value={f.name} onChange={set("name")} placeholder="e.g. Tomato" className={inp} /><datalist id="veg">{names.map(n => <option key={n} value={n} />)}</datalist></label>
          <label className="text-sm font-medium">Quantity (kg)<input required type="number" min={1} value={f.qty} onChange={set("qty")} className={inp} /></label>
          <label className="text-sm font-medium">Price per kg (Rs.)<input required type="number" min={1} value={f.price} onChange={set("price")} className={inp} /></label>
          <label className="text-sm font-medium">Fertilizer Type<select required value={f.fert} onChange={set("fert")} className={inp}><option>Organic</option><option>Chemical (NPK)</option><option>Mixed</option><option>None</option></select></label>
          <label className="text-sm font-medium">Harvest Date<input required type="date" value={f.harvest} onChange={set("harvest")} className={inp} /></label>
          <p className="rounded-lg bg-green-100 px-3 py-2 text-sm font-semibold text-green-900 sm:col-span-2">Generate Batch ID: {id ? s.products.find(p => p.id === id)?.batch : s.nextBatch(f.harvest)}</p>
          {err && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{err}</p>}
          <span className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => r.push("/farmer/stock")} className="rounded-lg border border-black/20 px-5 py-2">Cancel</button><button disabled={busy} className="rounded-lg bg-leaf px-5 py-2 font-semibold text-white disabled:opacity-60">{id ? "Save Changes" : "Add Listing"}</button></span></div></form></Card>
    </Shell>
  );
}
