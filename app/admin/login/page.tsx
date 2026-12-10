"use client";
import { useState } from "react";
import { login } from "@/lib/api";

const AFTER_LOGIN = "/admin"; // use "/admin/dashboard" if you want your own dashboard page

const field: React.CSSProperties = { width: "100%", padding: "12px", marginBottom: "12px", borderRadius: "8px", border: "1px solid #ccc", boxSizing: "border-box" };

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) { setError("Enter your email or phone number and your password."); return; }
    setBusy(true);
    try {
      const { token, user } = await login(email.trim(), password);
      if (user.role !== "admin") { setError("This is not an admin account."); setBusy(false); return; }
      localStorage.setItem("ft_token", token);
      localStorage.setItem("ft_role", "admin");
      localStorage.setItem("ft_profile", JSON.stringify({ id: user.id, name: user.name, business: user.business_name ?? "" }));
      window.location.assign(AFTER_LOGIN);
    } catch (err) {
      const m = (err as Error).message;
      setError(m === "Failed to fetch" || m.startsWith("NetworkError") ? "Cannot reach the server. Is the API running (start.bat)?" : m);
      setBusy(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px",
      backgroundColor: "#14532d",
      backgroundImage: "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600')",
      backgroundSize: "cover", backgroundPosition: "center",
    }}>
      <form onSubmit={handleLogin} style={{ background: "white", padding: "35px", borderRadius: "16px", width: "380px", maxWidth: "100%", boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
        <h1 style={{ textAlign: "center", color: "#11998e" }}>FarmLink</h1>
        <p style={{ textAlign: "center", color: "#666" }}>Admin Login</p>
        {error && <p role="alert" style={{ color: "red", textAlign: "center" }}>{error}</p>}
        <input type="text" autoComplete="username" placeholder="Email or phone" value={email} onChange={(e) => setEmail(e.target.value)} style={field} />
        <input type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={field} />
        <button type="submit" disabled={busy} style={{ width: "100%", padding: "12px", background: "#11998e", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", opacity: busy ? 0.6 : 1 }}>
          {busy ? "Logging in…" : "Login"}
        </button>
      </form>
    </div>
  );
}

