import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/prefs";
import { Store } from "@/lib/store";
const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head" });
const si = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-si" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
export const metadata: Metadata = { title: "FarmLink – Farm to retail, fully traceable", description: "Vegetable traceability and waste reduction platform" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body className={`${head.variable} ${body.variable} ${si.variable}`}><Providers><Store>{children}</Store></Providers></body></html>;
}
