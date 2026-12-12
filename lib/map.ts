export type Point = { lat: number; lng: number };

export function approximatePoint(lat: number, lng: number): Point | null {
  if (!(lat >= 4 && lat <= 22 && lng >= 116 && lng <= 128)) return null;
  const snap = (value: number) =>
    Number((Math.round(value * 50) / 50).toFixed(2));
  return { lat: snap(lat), lng: snap(lng) };
}

export function distanceKm(a: Point, b: Point) {
  const radians = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * radians) / 2) ** 2 +
    Math.cos(a.lat * radians) *
      Math.cos(b.lat * radians) *
      Math.sin(((b.lng - a.lng) * radians) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}
