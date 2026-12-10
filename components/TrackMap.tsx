// Google Maps route embed. No API key needed for this embed form.
export default function TrackMap({ from, to }: { from: [number, number]; to: [number, number] }) {
  const src = `https://www.google.com/maps?saddr=${from.join(",")}&daddr=${to.join(",")}&output=embed`;
  const open = `https://www.google.com/maps/dir/?api=1&origin=${from.join(",")}&destination=${to.join(",")}`;
  return (
    <div>
      <iframe title="Delivery route map" src={src} loading="lazy" className="h-80 w-full rounded-lg border-0" />
      <a href={open} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-leaf underline">Open in Google Maps</a>
    </div>
  );
}
