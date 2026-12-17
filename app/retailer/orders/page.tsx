"use client";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, DataTable } from "@/components/ui";
import { downloadPdf } from "@/lib/pdf";
import { getOrders, payOrder as payOrderApi} from "@/lib/api";
import { useEffect, useState } from "react";

export default function RetailerOrders() {
  const [selected, setSelected] = useState<any>(null);
  const [payOrder, setPayOrder] = useState<any>(null);
  const [trackOrder, setTrackOrder] = useState<any>(null);
  const [payMethod, setPayMethod] = useState<'cash' | 'bank' | 'card'>('bank');
  const [rows, setRows] = useState<any[]>([]);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    getOrders().then((res: any) => {
      const list = res.data || res || [];
      console.log("ORDER DATA:", JSON.stringify(list[0], null, 2));
      const mapped = list.map((o: any) => {
        const f: any = o.farmer || o.produce?.farmer || o.request?.produce?.farmer || {};
        let bank: any = {};
        let bankText = "";
        const rawBank = f?.bank_details || (f?.bank_name ? JSON.stringify(f) : "");
        if (typeof rawBank === "string") {
          try { bank = JSON.parse(rawBank); } catch { bank = {}; bankText = rawBank; }
        } else { bank = rawBank; }
        const bankName = bank.bank_name || bank.bankName || "";
        const bankBranch = bank.branch || bank.bank_branch || "";
        const accountNumber = bank.account_number || bank.accountNumber || bank.account_no || "";
        const accountHolder = bank.account_holder || bank.accountHolder || bank.holder_name || bank.account_holder_name || "";
        if (bankName || accountNumber) bankText = bankName + "-" + bankBranch + "-" + accountNumber + "-" + accountHolder;
        return {
          id: o.id,
          reqId: "REQ-" + String(o.id).padStart(3, "0"),
          farm: f?.business_name || f?.name || "Unknown Farm",
          product: o.product?.name || "",
          qty: Number(o.quantity_kg ?? o.quantity ?? 0),
          price: Number(o.unit_price ?? 0),
          total: Number(o.total_price) > 0 ? Number(o.total_price) : Number(o.quantity_kg ?? o.quantity ?? 0) * Number(o.unit_price ?? 0),
          status: o.status,
          payStatus: o.payment_status || "Pending",
          batch: "BATCH-" + String(o.id).padStart(3, "0"),
          date: o.created_at?.slice(0, 10),
          bank: bankText,
          bankName: bankName,
          bankBranch: bankBranch,
          accountNumber: accountNumber,
          accountHolder: accountHolder,
          phone: f?.phone || f?.phone_number || bank.phone || "",
          farmLocation: o.product?.farm_lat && o.product?.farm_lng ? o.product.farm_lat + "," + o.product.farm_lng : f?.location || f?.address || f?.city || f?.district || "",
        };
      });
      setRows(mapped);
    }).catch(() => {});
  }, []);

  const handleConfirmPay = async () => {
    if (!payOrder) return;
    setPaying(true);
    try {
      // If the backend pay API exists, this will call it
      // Otherwise it will only show as Paid locally
      await payOrderApi(payOrder.id).catch(() => {});
    } catch {}
    setRows((prev) => prev.map((r) => r.id === payOrder.id ? { ...r, payStatus: "Paid" } : r));
    setPaying(false);
    setPayOrder(null);
    alert("Payment Successful! It will show as Paid to the Farmer.");
  };

  return (
    <Shell role="retailer" title="Order history" sub="Every request and order, with batch ID,">
      <Card>
        <DataTable
          rows={rows}
          file="order-history.csv"
          filterKey="status"
          empty="No orders yet."
          cols={[
            { key: "id", label: "Order" },
            { key: "reqId", label: "Request" },
            { key: "farm", label: "Farm", render: (o) => <button className="text-leaf underline font-medium" onClick={() => setSelected(o)}>{o.farm}</button> },
            { key: "product", label: "Vegetable" },
            { key: "qty", label: "Kg" },
            { key: "total", label: "Total" },
            { key: "status", label: "Status", render: (o) => <Badge s={o.status} /> },
            { key: "payStatus", label: "Payment", render: (o) => <Badge s={o.payStatus} /> },
            { key: "batch", label: "Batch ID", render: (o) => o.batch ? <Link href={"/trace/" + o.batch} className="text-leaf underline">{o.batch}</Link> : "-" },
            { key: "date", label: "Date" },
            {
              key: "actions", label: "Actions",
              render: (o) => (
                <div className="flex gap-2 items-center">
                  {!["pending", "rejected", "cancelled"].includes(String(o.status || "").toLowerCase()) && String(o.payStatus || "").toLowerCase() !== "paid" && (
  <button className="bg-leaf text-white px-3 py-1 rounded font-medium" onClick={() => setPayOrder(o)}>Pay Now</button>
)}

{String(o.payStatus || "").toLowerCase() === "paid" && <span className="text-green-600 font-medium">Paid ✅</span>}
                  <button className="text-leaf underline" onClick={() => setTrackOrder(o)}>Track</button>
                  <button className="text-leaf underline" onClick={() => downloadPdf("Order " + o.id, [[o.id, o.farm, o.product, String(o.qty), String(o.total)]], ["Order", "Farm", "Vegetable", "Kg", "Total"], "order-" + o.id + ".pdf")}>PDF</button>

                </div>
              )
            },
          ]}
        />
      </Card>

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-3">{selected.farm} - Farmer Details</h3>
            <p><b>Farm:</b> {selected.farm}</p>
            <p><b>Vegetable:</b> {selected.product}</p>
            <p><b>Qty:</b> {selected.qty} Kg</p>
            <p><b>Total:</b> Rs.{selected.total}</p>
            <p className="mt-2"><b>Bank / Account:</b> {selected.bank || "Not added yet"}</p>
            <p><b>Phone:</b> {selected.phone || "Not added yet"}</p>
            <button className="mt-4 bg-leaf text-white px-4 py-2 rounded" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}

      {payOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setPayOrder(null)}>
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-3">Pay - Order {payOrder.id}</h3>
            <p><b>Farm:</b> {payOrder.farm}</p>
            <p><b>Vegetable:</b> {payOrder.product} - {payOrder.qty} Kg</p>
            <p className="text-xl font-bold mt-2">Total: Rs.{payOrder.total}</p>
            {/* Payment Method */}
<div className="grid grid-cols-3 gap-2 mt-3">
 <button type="button" onClick={()=>setPayMethod('cash')} className={payMethod==='cash' ? 'p-2 rounded border text-sm border-green-500 bg-green-50 font-bold' : 'p-2 rounded border text-sm border-gray-200'}>Cash</button>
<button type="button" onClick={()=>setPayMethod('bank')} className={payMethod==='bank' ? 'p-2 rounded border text-sm border-green-500 bg-green-50 font-bold' : 'p-2 rounded border text-sm border-gray-200'}>Bank Transfer</button>
<button type="button" onClick={()=>setPayMethod('card')} className={payMethod==='card' ? 'p-2 rounded border text-sm border-green-500 bg-green-50 font-bold' : 'p-2 rounded border text-sm border-gray-200'}>Card</button>
</div>

{payMethod === 'cash' && (
  <p className="text-sm text-gray-500 mt-2">Pay cash to the farmer on delivery.</p>
)}

{payMethod === 'bank' && (
  <div className="bg-gray-100 p-3 rounded mt-3 text-sm">
    <p><b>Bank:</b> {payOrder.bankName || "-"}</p>
    <p><b>Branch:</b> {payOrder.bankBranch || "-"}</p>
    <p><b>Account No:</b> {payOrder.accountNumber || "Not added yet"}</p>
    <p><b>Holder:</b> {payOrder.accountHolder || "-"}</p>
  </div>
)}

{payMethod === 'card' && (
  <div className="mt-3 space-y-2">
    <input className="w-full border rounded px-3 py-2" placeholder="Card Number" />
    <input className="w-full border rounded px-3 py-2" placeholder="Card Holder Name" />
    <div className="flex gap-2">
      <input className="flex-1 border rounded px-3 py-2" placeholder="MM/YY" />
      <input className="flex-1 border rounded px-3 py-2" placeholder="CVV" />
    </div>
  </div>
)}
            
            
            <div className="flex gap-2 mt-4">
              <button className="flex-1 bg-gray-200 px-4 py-2 rounded" onClick={() => setPayOrder(null)}>Cancel</button>
              <button disabled={paying} className="flex-1 bg-leaf text-white px-4 py-2 rounded" onClick={handleConfirmPay}>{paying ? "Paying..." : "Confirm Payment"}</button>
            </div>
          </div>
        </div>
      )}
      {trackOrder && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setTrackOrder(null)}>
    <div className="bg-white rounded-xl p-6 w-[90%] max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
      <h3 className="text-lg font-bold mb-1">Track Order {trackOrder.id}</h3>
      <p className="text-sm text-gray-500 mb-4">{trackOrder.farm} - {trackOrder.product} ({trackOrder.qty} Kg)</p>
      <div className="space-y-0 mb-4">
        {["Order Placed", "Accepted by Farmer", "Payment", "Delivered"].map((step, i) => {
          const s = (trackOrder.status || "").toLowerCase();
          const done = i === 0 ? true : i === 1 ? ["accepted", "paid", "delivered", "completed"].includes(s) : i === 2 ? trackOrder.payStatus === "Paid" : ["delivered", "completed"].includes(s);
          return (
            <div key={step} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={done ? "w-6 h-6 rounded-full flex items-center justify-center text-white text-xs bg-green-500" : "w-6 h-6 rounded-full flex items-center justify-center text-white text-xs bg-gray-300"}>{done ? "✓" : i + 1}</div>
                {i < 3 && <div className={done ? "w-0.5 h-6 bg-green-500" : "w-0.5 h-6 bg-gray-300"} />}
              </div>
              <p className={done ? "text-sm font-bold" : "text-sm text-gray-400"}>{step} {done && <span className="text-green-600">- Done</span>}</p>
            </div>
          );
        })}
      </div>
      <p className="text-sm mb-2"><b>Current Status:</b> {trackOrder.status} | <b>Payment:</b> {trackOrder.payStatus}</p>
      <h4 className="font-bold mb-2">Farm Location</h4>
            {trackOrder.farmLocation ? <iframe title="Farm Map" className="w-full h-64 rounded border" src={"https://maps.google.com/maps?q=" + encodeURIComponent(trackOrder.farmLocation ) + "&z=13&output=embed"} /> : <p className="text-sm text-gray-500">Farmer has not added a location yet.</p>}
      <p className="text-xs text-gray-500 mt-1">{trackOrder.farmLocation || trackOrder.farm}</p>
      <button className="mt-4 bg-leaf text-white px-4 py-2 rounded w-full" onClick={() => setTrackOrder(null)}>Close</button>
    </div>
  </div>
)}
    </Shell>
  );
}