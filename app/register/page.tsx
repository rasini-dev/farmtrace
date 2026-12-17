"use client";
import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import Logo from "@/components/Logo";
import { api } from "@/lib/api";
import { geocodeLocation } from "@/lib/geocode";
import { bgImage, DISTRICTS, img } from "@/lib/mock";
const inp = "mt-1 w-full rounded-lg border border-black/10 px-3 py-2";
export default function Register() {
  const [role, setRole] = useState<"farmer" | "retailer">("farmer"); const [f, setF] = useState({ name: "", phone: "", email: "", business: "", location: "", addressNo: "", street: "", password: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [show, setShow] = useState(false); const [done, setDone] = useState("");
  const up = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value }); const star = <span className="text-red-600"> *</span>;
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.location) return setErr("Select your location."); if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr("Enter a valid email address."); if (!/^[0-9+\s-]{9,15}$/.test(f.phone)) return setErr("Enter a valid phone number (9 to 15 digits)."); if (f.password.length < 8) return setErr("Password must be at least 8 characters.");
    const fullAddress = `${f.addressNo ? `No ${f.addressNo}, ` : ""}${f.street}, ${f.location}`;
    setBusy(true); const [lat, lng] = (await geocodeLocation(`${f.street}, ${f.location}`).catch(() => null)) ?? DISTRICTS[f.location];
    console.log("GEOCODE", f.street, f.location, lat, lng);
    try {
      const res = await api<{ token?: string; message?: string; user: { id: number; name: string } }>("/register", { method: "POST", body: JSON.stringify({ name: f.name, phone: f.phone, email: f.email, business: f.business, address: fullAddress, district: f.location, addressNo: f.addressNo, street: f.street, lat, lng, password: f.password, password_confirmation: f.password, role }) });
      if (!res.token) { setDone(res.message ?? "Registration received. An admin will approve your account."); setBusy(false); return; } const token = res.token; localStorage.setItem("ft_token", token); localStorage.setItem("ft_role", role); localStorage.setItem("ft_profile", JSON.stringify({ id: res.user.id, name: res.user.name, phone: f.phone, business: f.business, address: fullAddress })); window.location.assign(`/${role}`);
    } catch (x) { setErr((x as Error).message === "Failed to fetch" || (x as Error).message.startsWith("NetworkError") ? "Cannot reach the server. Start the Laravel backend, or try the demo dashboards on the login page." : (x as Error).message); setBusy(false); }
  }
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section style={bgImage(img.farm)} className="hidden flex-col justify-between p-10 text-white md:flex"><Logo light /><h2 className="font-head text-3xl font-bold leading-tight">Join Our<br />Smart Farming<br />Community</h2></section>
      <section className="flex items-center justify-center p-6"><div className="fade-up w-full max-w-sm">
        <h1 className="text-3xl font-bold">Create Account</h1><p className="text-ink/70">Start your journey with FarmLink</p><p className="mt-2 text-xs text-ink/60">Fields marked <span className="text-red-600">*</span> are required.</p>
        <form onSubmit={submit} noValidate className="mt-3 space-y-3">
          <label className="block text-sm font-medium">Full Name{star}<input required value={f.name} onChange={up("name")} placeholder="Enter your name" className={inp} /></label>
          <label className="block text-sm font-medium">Phone Number{star}<input required type="tel" value={f.phone} onChange={up("phone")} placeholder="Enter your phone number" className={inp} /></label>
          <label className="block text-sm font-medium">Email{star}<input required type="email" value={f.email} onChange={up("email")} placeholder="Enter your email" className={inp} /></label>
          <label className="block text-sm font-medium">{role === "farmer" ? "Farm Name" : "Shop Name"}{star}<input required value={f.business} onChange={up("business")} className={inp} /></label>
          <label className="block text-sm font-medium">Address No. (Optional)<input value={f.addressNo} onChange={up("addressNo")} placeholder="e.g. 45" className="mt-1 w-full rounded-lg border px-3 py-2" /></label>
          <label className="block text-sm font-medium">Street / Landmark<input required value={f.street} onChange={up("street")} placeholder="e.g. Temple eka laga" className="mt-1 w-full rounded-lg border px-3 py-2" /></label>
          <label className="block text-sm font-medium">Location{star}<select required value={f.location} onChange={up("location")} className={inp}><option value="">Select location</option>{Object.keys(DISTRICTS).map(d => <option key={d}>{d}</option>)}</select></label>
          <label className="block text-sm font-medium">Password{star}<span className="relative block"><input required type={show ? "text" : "password"} value={f.password} onChange={up("password")} placeholder="Create a password" className={`${inp} pr-10`} /><button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-3 top-3.5 text-ink/60">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
          <fieldset><legend className="text-sm font-medium">Account Type</legend><div className="mt-1 flex gap-6 text-sm">{(["farmer", "retailer"] as const).map(k => <label key={k} className="flex items-center gap-2"><input type="radio" name="role" checked={role === k} onChange={() => setRole(k)} />{k === "farmer" ? "Farmer" : "Retailer"}</label>)}</div></fieldset>
          {err && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</p>}
          {done && <p role="status" className="rounded-lg bg-green-100 p-3 text-sm text-green-900">{done}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-orange py-2.5 font-semibold text-white disabled:opacity-60">{busy ? "Creating…" : "Register"}</button></form>
        <p className="mt-4 text-center text-sm">Already have an account? <Link href="/login" className="font-semibold text-leaf">Login</Link></p>
      </div></section>
    </main>
  );
}
