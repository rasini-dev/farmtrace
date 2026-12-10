"use client";
export default function AvatarPicker({ value, onChange, onError }: { value: string; onChange: (v: string) => void; onError: (m: string) => void }) {
  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith("image/") || f.size > 2_000_000) return onError("Choose an image smaller than 2 MB.");
    const r = new FileReader(); r.onload = () => onChange(String(r.result)); r.readAsDataURL(f);
  }
  return (
    <div className="flex items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img src={value} alt="Profile preview" className="h-20 w-20 rounded-full object-cover" /> : <div className="grid h-20 w-20 place-items-center rounded-full bg-mint text-xs">No photo</div>}
      <label className="cursor-pointer rounded-lg border border-leaf px-4 py-2 text-sm font-medium text-leaf hover:bg-mint">Upload profile photo<input type="file" accept="image/*" onChange={pick} className="sr-only" /></label>
    </div>
  );
}
