"use client";
import { usePrefs, useRole } from "@/lib/prefs";
import Shell from "@/components/Shell";

export default function Settings() {
  const { lang, setLang, dark, toggleDark, fontSize, setFontSize } = usePrefs();
  const role = useRole();
  return (
    <Shell role={role} title="Settings" sub="Choose your language, theme and text size.">
      <div className="grid2">
        <div className="card">
          <h3>Language</h3>
          <p className="muted">Switch the whole app between English and Sinhala.</p>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => setLang("en")} className={lang === "en" ? "btn" : "btn ghost"}>English</button>
            <button onClick={() => setLang("si")} className={lang === "si" ? "btn" : "btn ghost"}>සිංහල</button>
            <button onClick={() => setLang("ta")} className={lang === "ta" ? "btn" : "btn ghost"}>தமிழ்</button>
          </div>
        </div>
        <div className="card">
          <h3>Theme</h3>
          <p className="muted">Light is easier in bright sun, dark is easier at night.</p>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => { if (dark) toggleDark(); }} className={!dark ? "btn" : "btn ghost"}>☀️ Light</button>
            <button onClick={() => { if (!dark) toggleDark(); }} className={dark ? "btn" : "btn ghost"}>🌙 Dark</button>
          </div>
        </div>
        <div className="card">
          <h3>Font Size</h3>
          <p className="muted">Small / Medium / Large - changes text size everywhere.</p>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            {(["small", "medium", "large"] as const).map(f => (
              <button key={f} onClick={() => setFontSize(f)} className={fontSize === f ? "btn" : "btn ghost"} style={{ textTransform: "capitalize" }}>{f}</button>
            ))}
          </div>
          <p className="muted" style={{ marginTop: 8 }}>Preview: This text changes size when you pick Small / Medium / Large.</p>
        </div>
      </div>
    </Shell>
  );
}