"use client";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();
  const logout = () => {
    localStorage.removeItem("admin");
    router.push("/admin/login");
  };
  return (
    <div style={{ minHeight: "100vh", backgroundImage: "url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&q=80'))", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed", padding: "20px", fontFamily: "Arial" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.95)", padding: "15px 25px", borderRadius: "12px" }}>
        <h1 style={{ color: "#11998e", margin: 0 }}>🌱 FarmTrace - Admin Dashboard</h1>
        <button onClick={logout} style={{ padding: "10px 20px", background: "#ff4444", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>Logout</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "15px", marginTop: "20px" }}>
        {[
          { t: "Total Farmers", v: "128", e: "👨‍🌾", c: "#4CAF50" },
          { t: "Total Orders", v: "342", e: "📦", c: "#2196F3" },
          { t: "Revenue", v: "Rs. 485,000", e: "💰", c: "#FF9800" },
          { t: "Products", v: "56", e: "🥬", c: "#9C27B0" },
        ].map((s) => (
          <div key={s.t} style={{ background: "rgba(255,255,255,0.95)", padding: "20px", borderRadius: "12px", textAlign: "center" }}>
            <div style={{ fontSize: "35px" }}>{s.e}</div>
            <h2 style={{ color: s.c, margin: "5px 0" }}>{s.v}</h2>
            <p style={{ color: "#666", margin: 0 }}>{s.t}</p>
          </div>
        ))}
      </div>
      <div style={{ background: "rgba(255,255,255,0.95)", padding: "20px", borderRadius: "12px", marginTop: "20px" }}>
        <h2>🎉 Welcome Admin!</h2>
        <p>Login was successful! You can now manage everything from this dashboard.</p>
        <p><b>Email:</b> admin@farmtrace.lk</p>
      </div>
    </div>
  );
}
