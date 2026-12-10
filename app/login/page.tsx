"use client";
import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Sprout, Store } from "lucide-react";
import Logo from "@/components/Logo";
import { login, forgotPassword, Role } from "@/lib/api";
import { bgImage, img } from "@/lib/mock";
type E = { id?: string; pw?: string };
const inp = "mt-1 w-full rounded-lg border px-3 py-2"
export default function Login() {
  const [role, setRole] = useState<"farmer" | "retailer">("farmer"); const [f, setF] = useState({ id: "", pw: "" }); const [e, setE] = useState<E>({}); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [show, setShow] = useState(false); const [forgot, setForgot] = useState(false);
  function check() { const x: E = {}; if (!f.id.trim()) x.id = "Phone number or email is required."; if (!f.pw) x.pw = "Password is required."; else if (f.pw.length < 8) x.pw = "Password must be at least 8 characters."; setE(x); return !Object.keys(x).length; }
  async function submit(ev: React.FormEvent) {
    ev.preventDefault(); setErr(""); if (!check()) return; setBusy(true);
    try {
      const { token, user } = await login(f.id.trim(), f.pw);
      if (user.role !== role) { setErr(`This is a ${user.role} account. Choose "${user.role === "farmer" ? "Farmer" : "Retailer"}" above.`); setBusy(false); return; }
      localStorage.setItem("ft_token", token); localStorage.setItem("ft_role", user.role); localStorage.setItem("ft_profile", JSON.stringify({ id: user.id, name: user.name, business: user.business_name ?? "", address: user.address ?? "" })); if (user.avatar_url) localStorage.setItem("ft_avatar", user.avatar_url); else localStorage.removeItem("ft_avatar"); window.location.assign(`/${user.role}`);
    } catch (x) { setErr((x as Error).message === "Failed to fetch" || (x as Error).message.startsWith("NetworkError") ? "Cannot reach the server. Use a demo dashboard below." : (x as Error).message); setBusy(false); }
  }
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section style={bgImage(img.field)} className="hidden flex-col justify-between p-10 text-white md:flex"><Logo light /><h2 className="font-head text-3xl font-bold leading-tight">Together for a<br />Greener Tomorrow</h2></section>
      <section className="flex items-center justify-center p-6"><div className="fade-up w-full max-w-sm">
        <h1 className="text-3xl font-bold">Welcome Back!</h1><p className="text-ink/70">Login to your account</p>
        <div className="mt-4 grid grid-cols-2 gap-3">{([["farmer", "Farmer", "Share your produce", Sprout], ["retailer", "Retailer", "Find fresh produce", Store]] as const).map(([k, l, d, Icon]) => <button key={k} type="button" aria-pressed={role === k} onClick={() => setRole(k)} className={`rounded-xl border-2 p-3 text-center ${role === k ? "border-leaf bg-mint" : "border-black/10"}`}><Icon className="mx-auto text-leaf" /><b className="block">{l}</b><span className="text-xs text-ink/60">{d}</span></button>)}</div>
        <p className="mt-3 text-xs text-ink/60">Fields marked <span className="text-red-600">*</span> are required.</p>
        <form onSubmit={submit} noValidate className="mt-2 space-y-3">
          <div><label htmlFor="id" className="text-sm font-medium">Phone Number / Email <span className="text-red-600">*</span></label><input id="id" autoComplete="username" aria-required="true" aria-invalid={!!e.id} value={f.id} onChange={x => setF({ ...f, id: x.target.value })} placeholder="Enter your phone number or email" className={`${inp} ${e.id ? "border-red-600" : "border-black/10"}`} />{e.id && <p role="alert" className="mt-1 text-sm text-red-700">{e.id}</p>}</div>
          <div><label htmlFor="pw" className="text-sm font-medium">Password <span className="text-red-600">*</span></label><span className="relative block"><input id="pw" type={show ? "text" : "password"} autoComplete="current-password" aria-required="true" aria-invalid={!!e.pw} value={f.pw} onChange={x => setF({ ...f, pw: x.target.value })} placeholder="Enter password" className={`${inp} pr-10 ${e.pw ? "border-red-600" : "border-black/10"}`} /><button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-3 top-3.5 text-ink/60">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>{e.pw && <p role="alert" className="mt-1 text-sm text-red-700">{e.pw}</p>}</div>
          <div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" defaultChecked />Remember me</label><button type="button" onClick={() => setForgot(true)} className="text-leaf">Forgot password?</button></div>
          {forgot && <p role="status" className="rounded-lg bg-mint p-2 text-sm">Password reset by email is coming in the next version. For now, ask the admin to reset it.</p>}
          {forgot && <button type="button" onClick={async () => { try { const r = await forgotPassword(f.id.trim(), f.pw); setErr(r.message) } catch { setErr("Reset failed") } }} className="mt-2 w-full rounded-lg bg-black px-4 py-2 text-white">Reset Password</button>}
          {err && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</p>}
          {!forgot && <button disabled={busy} className="w-full rounded-lg bg-leaf py-2.5 font-semibold text-white disabled:opacity-60">{busy ? "Logging in…" : "Login"}</button>}</form>
        <p className="my-3 text-center text-xs text-ink/50">or continue with</p><button type="button" disabled title="Coming soon" className="w-full rounded-lg border border-black/15 py-2 text-sm text-ink/50">Google (coming soon)</button>
        <p className="mt-4 text-center text-sm">Don&apos;t have an account? <Link href="/register" className="font-semibold text-leaf">Register here</Link></p>
        <p className="mt-4 text-center text-xs text-ink/60">Demo dashboards: {(["farmer", "retailer", "admin"] as Role[]).map(x => <a key={x} href={`/${x}`} className="mx-1 text-leaf underline">{x}</a>)}</p>
      </div></section>
    </main>
  );
}
