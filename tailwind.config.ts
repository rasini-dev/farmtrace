import type { Config } from "tailwindcss";
const c = (v: string) => `rgb(var(--${v}) / <alpha-value>)`;
export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { leaf: c("leaf"), deep: c("deep"), mint: c("mint"), sage: c("sage"), ink: c("ink"), page: c("page"), surface: c("surface"), side: c("side"), orange: c("orange") },
    fontFamily: { head: ["var(--font-head)", "sans-serif"], body: ["var(--font-body)", "sans-serif"] },
  } },
  plugins: [],
} satisfies Config;
