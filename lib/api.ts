// Laravel + Sanctum client. If the API is offline, pages fall back to demo data (lib/mock.ts).
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
export type Role = "farmer" | "retailer" | "admin";
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("ft_token") : null;
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { "Content-Type": "application/json", Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message ?? `Request failed (${res.status})`);
  if (res.status === 204) return undefined as T;
  return res.json();
}
export const login = (email: string, password: string) => api<{ token: string; user: { id: number; name: string; role: Role; business_name?: string; address?: string | null; avatar_url?: string | null } }>("/login", { method: "POST", body: JSON.stringify({ login: email, password }) });
export const forgotPassword = (email: string, password: string) => api<{ message: string }>("/forgot-password", { method: "POST", body: JSON.stringify({ email, password }) });
export async function getOrders() {
  return api("/orders");
}

export async function getMyOrders() {
  return api("/orders?mine=1");
}
export const payOrder = (id: number) => api("/orders/" + id + "/pay", {method: "POST"});


