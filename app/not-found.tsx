import Link from "next/link";
export default function NotFound() {
  return <main className="grid min-h-screen place-items-center p-6 text-center"><div><p className="font-head text-7xl font-extrabold text-deep">404</p><h1 className="mt-2 text-2xl font-bold">This page has been harvested already</h1><p className="mt-2 text-ink/70">The page you are looking for does not exist.</p><Link href="/" className="mt-5 inline-block rounded-lg bg-leaf px-5 py-2.5 font-semibold text-white">Back to home</Link></div></main>;
}
