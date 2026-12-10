"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Lang = "en" | "si" | "ta";
type Theme = "light" | "dark";
type FontSize = "small" | "medium" | "large";
export type Role =  "farmer" | "retailer" | "admin";

const si: Record<string, string> = {
  "Dashboard": "උපකරණ පුවරුව", "Products": "නිෂ්පාදන", "Orders": "ඇණවුම්",
  "Messages": "පණිවිඩ", "Settings": "සැකසුම්", "Profile": "පැතිකඩ",
  "Language": "භාෂාව", "Theme": "තේමාව", "Font Size": "අකුරු ප්‍රමාණය",
  "Light": "ආලෝකය", "Dark": "අඳුරු", "Small": "කුඩා", "Medium": "මධ්‍යම",
  "Large": "විශාල", "Logout": "ඉවත් වන්න", "FarmLink": "ෆාම්ලින්ක්",
};
const ta: Record<string, string> = {
  "Dashboard": "டாஷ்போர்டு", "Products": "தயாரிப்புகள்", "Orders": "ஆர்டர்கள்",
  "Messages": "செய்திகள்", "Settings": "அமைப்புகள்", "Profile": "சுயவிவரம்",
  "Language": "மொழி", "Theme": "தீம்", "Font Size": "எழுத்து அளவு",
  "Light": "வெளிச்சம்", "Dark": "இருட்டு", "Small": "சிறியது", "Medium": "நடுத்தரம்",
  "Large": "பெரியது", "Logout": "வெளியேறு", "FarmLink": "பார்ம்லிங்க்",
};

const Ctx = createContext<any>(null);

export function usePrefs() {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePrefs must be used inside Providers");
  return c;
}

export function useRole(): Role {
  const [role, setRole] = useState<Role>("farmer");
  useEffect(() => {
    const r = localStorage.getItem("ft_role") || localStorage.getItem("role") || "farmer";
    if (r == "farmer" || r == "retailer" || r == "admin") setRole(r as Role);
    else setRole("farmer");
  }, []);
  return role;
}

async function autoTranslatePage(lang: Lang) {
  if (lang == "en") return;
  const els = document.querySelectorAll("body *:not(script):not(style)");
  const cache: Record<string, string> = JSON.parse(localStorage.getItem("ft_trans_cache") || "{}");
  const base = "https:" + "//translate.googleapis.com/translate_a/single?client=gtx&sl=en&dt=t&q=";
  for (const el of Array.from(els)) {
    if (el.children.length == 0 && el.textContent && el.textContent.trim()) {
      const txt = el.textContent.trim();
      if (txt.length > 2 && txt.length < 80) {
        const key = lang + ":" + txt;
        if (cache[key]) { el.textContent = cache[key]; continue; }
        try {
          const url = base + encodeURIComponent(txt) + "&tl=" + lang;
          const r = await fetch(url);
          const d = await r.json();
          const out = d && d[0] && d[0][0] && d[0][0][0] ? d[0][0][0] : "";
          if (out && out != txt) { cache[key] = out; el.textContent = out; }
        } catch (e) {}
      }
    }
  }
  localStorage.setItem("ft_trans_cache", JSON.stringify(cache));
}

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<Theme>("light");
  const [font, setFontState] = useState<FontSize>("medium");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sL = localStorage.getItem("ft_lang");
    if (sL == "si" || sL == "ta") setLangState(sL);
    if (localStorage.getItem("ft_theme") == "dark") setThemeState("dark");
    const sF = localStorage.getItem("ft_font");
    if (sF == "small" || sF == "large") setFontState(sF as FontSize);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.font = font;
    document.documentElement.style.fontSize = font == "small" ? "14px" : font == "large" ? "18px" : "16px";
    localStorage.setItem("ft_theme", theme);
    localStorage.setItem("ft_font", font);
  }, [theme, font, loaded]);

  const pathname = usePathname();
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("ft_lang", lang);
    document.documentElement.lang = lang;
    const timer = setTimeout(() => autoTranslatePage(lang), 600);
    return () => clearTimeout(timer);
  }, [lang, loaded, pathname]);

  const setLang = (l: Lang) => { setLangState(l); setTimeout(() => window.location.reload(), 100); };
  const t = (s: string) => { if (lang == "si") return si[s] || s; if (lang == "ta") return ta[s] || s; return s; };

  return (
    <Ctx.Provider value={{
      lang, setLang,
      theme, setTheme: setThemeState,
      font, setFont: setFontState,
      dark: theme == "dark",
      toggleDark: () => setThemeState(theme == "dark" ? "light" : "dark"),
      fontSize: font,
      setFontSize: setFontState,
      t
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { t, setLang } = usePrefs();
  const path = usePathname();
  const role = useRole();
  const links = [
    { href: "/" + role + "/dashboard", label: t("Dashboard") },
    { href: "/" + role + "/orders", label: t("Orders") },
    { href: "/" + role + "/messages", label: t("Messages") },
    { href: "/settings", label: t("Settings") },
    { href: "/profile", label: t("Profile") },
  ];
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 p-4 border-r" style={{ background: "rgb(var(--surface))" }}>
        <div className="font-bold text-xl mb-6">{t("FarmLink")}</div>
        <nav className="flex flex-col gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={path == l.href ? "btn" : "btn ghost"}>{l.label}</Link>
          ))}
        </nav>
        <div className="mt-8 flex gap-1 flex-wrap">
          <button className="btn ghost" onClick={() => setLang("en")}>English</button>
          <button className="btn ghost" onClick={() => setLang("si")}>සිංහල</button>
          <button className="btn ghost" onClick={() => setLang("ta")}>தமிழ்</button>
        </div>
        <button className="btn ghost mt-4 w-full" onClick={() => { localStorage.clear(); window.location.href = "/login"; }}>{t("Logout")}</button>
      </aside>
      <main className="flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}