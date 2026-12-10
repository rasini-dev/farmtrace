export default function Logo({ light = false, size = 30 }: { light?: boolean; size?: number }) {
  return (
    <span className="flex items-center gap-2 font-head text-2xl font-extrabold">
      <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden><path d="M24 44C9 40 5 25 8 6c15 2 25 9 20 28" fill="#43a047" /><path d="M26 44c0-15 6-25 19-31 2 15-5 27-19 31z" fill="#9ccc65" /></svg>
      <span className={light ? "text-white" : "text-deep"}>Farm<span className={light ? "text-lime-300" : "text-leaf"}>Link</span></span>
    </span>
  );
}
