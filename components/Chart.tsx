"use client";
import { useEffect, useRef } from "react";
import { Chart as C, ChartConfiguration, registerables } from "chart.js";
C.register(...registerables);
export default function Chart({ type, labels, data, label }: { type: "line" | "bar" | "doughnut"; labels: string[]; data: number[]; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const pal = ["#1f7a3d", "#f59e0b", "#0ea5e9", "#ef4444", "#8b5cf6"];
    const cfg = { type, data: { labels, datasets: [{ label, data, borderColor: "#1f7a3d", borderWidth: type === "doughnut" ? 0 : 2, backgroundColor: type === "line" ? "rgba(31,122,61,.2)" : pal, fill: type === "line", tension: 0.35 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: type === "doughnut" } } } } as ChartConfiguration;
    const ch = new C(ref.current, cfg); return () => ch.destroy();
  }, [type, labels.join("|"), data.join("|"), label]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="h-56"><canvas ref={ref} role="img" aria-label={label} /></div>;
}
