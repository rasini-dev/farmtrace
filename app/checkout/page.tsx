"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export default function CheckoutPage() {
  const s = useStore();
  const router = useRouter();
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [amount, setAmount] = useState("1000");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
  const a = new URLSearchParams(window.location.search).get("amount");
  if (a) setAmount(a);
}, []);

  async function handlePay(e: any) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:8000/api/payments/card", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json"},
        body: JSON.stringify({ card_name: cardName, card_number: cardNumber, amount: Number(amount) }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg("Payment Successful! Creating order...");
try {
  const raw = sessionStorage.getItem("pendingRequest");
  if (raw) {
    const p = JSON.parse(raw);
    await s.placeRequest(p.veg, p.want, p.need, p.picked, p.pay);
    sessionStorage.removeItem("pendingRequest");
  }
} catch {}
setTimeout(() => router.push("/orders"), 1000);
      } else setMsg(" Failed: " + (data.message || "Try again"));
    } catch { setMsg(" Backend is not connecting"); }
    setLoading(false);
  }

  const input = { padding: 12, border: "1px solid #ccc", borderRadius: 8, width: "100%" } as any;

  return (
    <div style={{ maxWidth: 450, margin: "40px auto", padding: 20, border: "1px solid #ddd", borderRadius: 12 }}>
      <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>💳 Card Payment (Demo)</h1>
      <form onSubmit={handlePay} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input placeholder="Amount (Rs.)" value={amount} onChange={(e) => setAmount(e.target.value)} required style={input} />
        <input placeholder="Name on Card" value={cardName} onChange={(e) => setCardName(e.target.value)} required style={input} />
        <input placeholder="Card Number - 4242 4242 4242 4242" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} required style={input} />
        <div style={{ display: "flex", gap: 12 }}>
          <input placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} required style={input} />
          <input placeholder="CVV" value={cvv} onChange={(e) => setCvv(e.target.value)} required style={input} />
        </div>
        <button disabled={loading} style={{ padding: 14, background: "#16a34a", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>
          {loading ? "Processing..." : "Pay Rs." + amount}
        </button>
      </form>
      {msg && <p style={{ marginTop: 16 }}>{msg}</p>}
    </div>
  );
}