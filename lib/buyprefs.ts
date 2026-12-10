"use client";
import { useEffect, useState } from "react";
import { api } from "./api";
import { BuyPrefs, DEFAULT_PREFS } from "./match";
// Retailer buying preferences. Cached on this device; saved to the account when logged in (live mode).
export function useBuyPrefs(): [BuyPrefs, (p: BuyPrefs) => void] {
  const [p, setP] = useState<BuyPrefs>(DEFAULT_PREFS);
  useEffect(() => {
    try { const v = localStorage.getItem("ft_buyprefs"); if (v) setP({ ...DEFAULT_PREFS, ...JSON.parse(v) }); } catch {}
    if (localStorage.getItem("ft_token")) api<{ preferences?: Partial<BuyPrefs> | null }>("/me").then(u => { if (u.preferences) { const n = { ...DEFAULT_PREFS, ...u.preferences }; setP(n); try { localStorage.setItem("ft_buyprefs", JSON.stringify(n)); } catch {} } }).catch(() => {});
  }, []);
  return [p, n => { setP(n); try { localStorage.setItem("ft_buyprefs", JSON.stringify(n)); } catch {} if (localStorage.getItem("ft_token")) api("/me/preferences", { method: "PUT", body: JSON.stringify(n) }).catch(() => {}); }];
}
