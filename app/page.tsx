import Link from "next/link";
import { Handshake, Recycle, ScanLine, Sprout } from "lucide-react";
import Logo from "@/components/Logo";
import { img } from "@/lib/mock";
const tiles = [[Recycle, "Reduce Waste", "Sell surplus before it spoils."], [ScanLine, "Track Every Batch", "A batch ID and QR code for every harvest."], [Handshake, "Build Trust", "Ratings, invoices and a clear order history."], [Sprout, "Support Farmers", "Direct requests from retailers, fair prices."]] as const;
export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between bg-surface/95 px-6 py-3 shadow-sm backdrop-blur"><Logo />
        <nav className="flex items-center gap-5 text-sm font-medium"><a href="#top" className="hidden sm:block">Home</a><a href="#about" className="hidden sm:block">About</a><a href="#features" className="hidden sm:block">Features</a><a href="#contact" className="hidden sm:block">Contact</a>
          <Link href="/login" className="rounded-lg border border-leaf px-4 py-1.5 text-leaf">Login</Link><Link href="/register" className="rounded-lg bg-leaf px-4 py-1.5 text-white">Register</Link></nav></header>
      <section id="top" style={{ backgroundColor: "#0b3b21", backgroundImage: `linear-gradient(90deg,rgba(8,52,28,.88),rgba(8,52,28,.35)),url(${img.field})`, backgroundSize: "cover", backgroundPosition: "center" }} className="px-6 pb-24 pt-20 text-white md:px-16">
        <div className="fade-up max-w-xl"><h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Smart Farm-to-Retail Traceability System</h1><p className="mt-4 text-lg text-white/90">Reduce Vegetable Waste.<br />Build Trust in Every Purchase.</p>
          <div className="mt-6 flex gap-3"><Link href="/register" className="rounded-lg bg-orange px-6 py-3 font-semibold text-white">Get Started →</Link><a href="#features" className="rounded-lg border border-white/70 px-6 py-3 font-semibold">Learn More</a></div></div></section>
      <section id="features" className="-mt-12 grid gap-4 px-6 sm:grid-cols-2 md:grid-cols-4 md:px-16">{tiles.map(([Icon, t, d]) => <div key={t} className="lift fade-up rounded-xl bg-surface p-5 text-center shadow ring-1 ring-black/5"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-mint text-leaf"><Icon size={24} /></span><h2 className="mt-3 font-bold">{t}</h2><p className="mt-1 text-sm text-ink/70">{d}</p></div>)}</section>
      <section id="about" className="mx-auto max-w-3xl px-6 py-14 text-center"><h2 className="text-2xl font-bold text-deep">From the Field to the Shelf</h2><p className="mt-3 text-ink/80">Farmers list vegetables with a batch ID. Retailers send requests and the farmer accepts. Every order can be traced, tracked and invoiced, and surplus produce is sold before it is wasted.</p></section>
      <footer id="contact" className="bg-side px-6 py-6 text-center text-sm text-white/80">© 2026 FarmLink · Final year project. To join the pilot, register or ask your cooperative or agri officer.</footer>
    </>
  );
  
}
