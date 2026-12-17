export async function geocodeLocation(place: string): Promise<[number, number] | null> {
  const q = encodeURIComponent(place + ", Sri Lanka");
  const url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + q;
  const res = await fetch(url, { headers: { "Accept-Language": "en" } });
  const data = await res.json();
  if (!data.length) return null;
  return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
}