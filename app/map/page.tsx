"use client";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import Shell from "@/components/Shell";
import { Card } from "@/components/ui";
import { homePos, km, LL, POS, SHOP } from "@/lib/match";
import { useRole } from "@/lib/prefs";
import { useStore } from "@/lib/store";
const pop = (lines: string[]) => { const d = document.createElement("div"); lines.forEach((t, i) => { const e = document.createElement(i ? "div" : "b"); e.textContent = t; d.appendChild(e); }); return d; }; // textContent keeps user-entered names safe
export default function MapPage() {
  const role = useRole(); const s = useStore(); const el = useRef<HTMLDivElement>(null); const [me, setMe] = useState<LL>(SHOP); const [gps, setGps] = useState(false);
  useEffect(() => { setMe(homePos()); navigator.geolocation?.getCurrentPosition(p => { setMe([p.coords.latitude, p.coords.longitude]); setGps(true); }); }, []);
  const byFarm = new Map<string, { farm: string; pos: LL; items: string[] }>();
  for (const p of s.products) { if (p.stock <= 0) continue; const pos: LL | undefined = p.lat ? [p.lat, p.lng] : POS[p.farm]; if (!pos) continue; const g = byFarm.get(p.farm) ?? { farm: p.farm, pos, items: [] }; if (!g.items.includes(p.name)) g.items.push(p.name); byFarm.set(p.farm, g); }
  const farms = Array.from(byFarm.values()).sort((a, b) => km(me, a.pos) - km(me, b.pos)); const key = JSON.stringify(farms.map(f => [f.farm, f.pos, f.items.length]));
  useEffect(() => {
    let map: { remove: () => void } | undefined; let dead = false;
    (async () => {
      const L = await import("leaflet"); if (dead || !el.current) return;
      const m = L.map(el.current).setView(me, 9); map = m;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors" }).addTo(m);
      L.circleMarker(me, { radius: 9, color: "#1d4ed8", fillOpacity: 0.9 }).addTo(m).bindPopup(pop(["You are here"]));
      farms.forEach(f => L.circleMarker(f.pos, { radius: 9, color: "#1f7a3d", fillOpacity: 0.9 }).addTo(m).bindPopup(pop([f.farm, `${km(me, f.pos).toFixed(1)} km away`, f.items.slice(0, 6).join(", ")])));
    })();
    return () => { dead = true; map?.remove(); };
  }, [me, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Shell role={role} title="Farm map" sub="Farms near you, with distance.">
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2"><div ref={el} role="application" aria-label="Map of farms" className="z-0 h-96 w-full rounded-lg" /></Card>
        <Card><h2 className="mb-1 text-lg font-bold">Nearest farms</h2><p className="mb-3 text-xs text-ink/60">{gps ? "Using your GPS location." : "Using the district you registered with (allow GPS for exact distance)."}</p>
          {farms.length === 0 && <p className="text-sm text-ink/60">No farm locations yet.</p>}
          <ul className="space-y-3 text-sm">{farms.map(f => <li key={f.farm}><b>{f.farm}</b><br />{f.items.slice(0, 5).join(", ")}<br /><span className="text-leaf">{km(me, f.pos).toFixed(1)} km away</span></li>)}</ul></Card>
      </div>
    </Shell>
  );
}
