"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import Shell from "@/components/Shell";
import TrackMap from "@/components/TrackMap";
import { Badge, Card } from "@/components/ui";
import { homePos, POS, SHOP } from "@/lib/match";
import { FARM_BANK, rs, when } from "@/lib/mock";
import { useRole } from "@/lib/prefs";
import { useStore } from "@/lib/store";
const steps = ["Order Placed", "Approved", "On Delivery", "Delivered"]; const inp = "rounded-lg border border-black/10 px-3 py-2";
export default function Track() {
  const { id } = useParams<{ id: string }>(); const role = useRole(); const s = useStore(); const o = s.orders.find(x => x.id === decodeURIComponent(id)); const [home, setHome] = useState(SHOP); useEffect(() => setHome(homePos()), []); const [ref, setRef] = useState(""); const [note, setNote] = useState(""); const [report, setReport] = useState(false);
  const idx = o ? ({ Pending: 0, Accepted: 1, Shipped: 2, Delivered: 3 } as Record<string, number>)[o.status] ?? -1 : -1; const [driver, phone, vehicle, eta] = (o?.transport ?? "").split(" · ");
  const canPayRef = !!0 && role === "retailer" && ["unpaid","pending"].includes(String(o?.payStatus || "").toLowerCase());
  const canConfirm = !!o && role === "farmer" && (o.payStatus === "Awaiting confirmation" || (o.payMethod === "Cash on Delivery" && o.status === "Delivered" && o.payStatus === "Unpaid"));
  const [showPay, setShowPay] = useState(false);
  const [card, setCard] = useState(""); const [exp, setExp] = useState(""); const [cvv, setCvv] = useState(""); const [cname, setCname] = useState("");
  const [cardError, setCardError] = useState("");

  const payWithCard = () => {
    if (!o) return;
    if (cname.trim().length < 3 || card.replace(/\s/g, "").length < 12 || exp.trim().length < 4 || cvv.trim().length < 3) {
      setCardError("Please fill all card details correctly.");
      return;
    }
    // Demo payment: auto-generate a reference like a real gateway would
    const simRef = "SIM-" + Math.floor(1000 + Math.random() * 9000);
    s.submitPayRef(o.id, simRef);
    setShowPay(false); setCard(""); setExp(""); setCvv(""); setCname(""); setCardError("");
  };

  return (
    <Shell role={role} title="Order Tracking" action={<Link href="/orders" className="flex items-center gap-1 rounded-lg border border-black/20 px-3 py-1.5 text-sm"><ArrowLeft size={16} />Back</Link>}>
      {!o ? <Card><p>{s.ready ? "Order not found." : "Loading…"}</p></Card> : <>
        
         
            <Card><h3 className="mb-2 font-bold">Payment</h3><p className="text-sm"><b>Method:</b> {o.payMethod} · <Badge s={o.payStatus} /></p>
              {o.payMethod === "Bank Transfer" && <p className="mt-1 text-sm"><b>Pay to:</b> {o.bank || FARM_BANK[o.farm] || "Bank details not added by farmer yet."}</p>}
              {o.payRef && <p className="mt-1 text-sm"><b>Reference:</b> {o.payRef}</p>}
              {o.payStatus === "Awaiting confirmation" && <p className="mt-2 text-sm font-semibold text-amber-700">Payment sent. Waiting for farmer to confirm.</p>}
              
              {/* Bank Transfer: retailer types the ref from their own bank app */}
              

             {canPayRef && o.payMethod === "Card" && (
  <button onClick={() => setShowPay(true)} className="mt-3 px-4 py-2 bg-green-600 text-white rounded">
    Pay Now
  </button>
)}
{showPay && (
  <div className="mt-3 space-y-2">
    <input value={card} onChange={e => setCard(e.target.value)} placeholder="Card number" className="w-full border rounded px-3 py-2" />
    <input value={exp} onChange={e => setExp(e.target.value)} placeholder="MM/YY" className="w-full border rounded px-3 py-2" />
    <input value={cvv} onChange={e => setCvv(e.target.value)} placeholder="CVV" className="w-full border rounded px-3 py-2" />
    <button onClick={payWithCard} className="px-4 py-2 bg-green-600 text-white rounded">Pay</button>
  </div>
)}
    </Card>   
  </>}
  </Shell>
  
    
  );
}