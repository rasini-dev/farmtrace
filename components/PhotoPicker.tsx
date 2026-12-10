"use client";
import { readImage } from "@/lib/image";
export default function PhotoPicker({ value, onChange, onError }: { value: string; onChange: (v: string) => void; onError: (m: string) => void }) {
  async function pick(e: React.ChangeEvent<HTMLInputElement>) { const f = e.target.files?.[0]; if (!f) return; try { onChange(await readImage(f)); onError(""); } catch (x) { onError((x as Error).message); } }
  return (
    <div className="flex items-center gap-4 sm:col-span-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img src={value} alt="Vegetable preview" className="h-20 w-20 rounded-lg object-cover" /> : <div className="grid h-20 w-20 place-items-center rounded-lg bg-mint text-xs">No photo</div>}
      <label className="cursor-pointer rounded-lg border border-leaf px-4 py-2 text-sm font-medium text-leaf hover:bg-mint">Upload vegetable photo <span className="text-red-600">*</span><input type="file" accept="image/*" onChange={pick} className="sr-only" /></label>
    </div>
  );
}
