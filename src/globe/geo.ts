import { LAND_BITS, LAND_STEP } from "./land";
import { ZONES } from "./timezones";

export type Vec = [x: number, y: number, z: number];

const RAD = Math.PI / 180;

export function toVec(lat: number, lon: number): Vec {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
}

export const angleBetween = (a: Vec, b: Vec) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));

/** Unit vectors for every land dot. Must walk the grid in the same order the mask was generated in. */
export function landDots(): Vec[] {
  const bytes = Uint8Array.from(atob(LAND_BITS), (c) => c.charCodeAt(0));
  const dots: Vec[] = [];
  let bit = 0;
  for (let row = 0; row < 180 / LAND_STEP; row++) {
    const lat = 90 - LAND_STEP * (row + 0.5);
    const count = Math.max(1, Math.round((360 * Math.cos(lat * RAD)) / LAND_STEP));
    for (let i = 0; i < count; i++, bit++) {
      if (bytes[bit >> 3] & (1 << (bit & 7))) dots.push(toVec(lat, -180 + (360 * (i + 0.5)) / count));
    }
  }
  return dots;
}

/** Great-circle path from a to b that lifts off the surface; longer hops rise higher, capped so arcs stay on the canvas. */
export function arcPath(a: Vec, b: Vec, steps = 64): Vec[] {
  const angle = angleBetween(a, b);
  const sin = Math.sin(angle);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const lift = (1 + Math.min(0.15, 0.16 * angle) * Math.sin(Math.PI * t)) / sin;
    const p = Math.sin((1 - t) * angle) * lift;
    const q = Math.sin(t * angle) * lift;
    return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  });
}

/** A rough position from the browser's time zone. No permission prompt, no request. */
export function visitorPosition(): { lat: number; lon: number } {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  const slash = zone.indexOf("/");
  const entry = ZONES[zone.slice(0, slash)]?.split("|").find((e) => e.startsWith(`${zone.slice(slash + 1)} `));
  if (entry) {
    const [, lat, lon] = entry.split(" ");
    return { lat: Number(lat), lon: Number(lon) };
  }
  // Unknown zone (for example plain "UTC"): the offset still gives a longitude.
  return { lat: 30, lon: -new Date().getTimezoneOffset() / 4 };
}

const SERVERS = [
  { name: "web-fra", lat: 50, lon: 9 },
  { name: "db-sgp", lat: 1, lon: 104 },
  { name: "web-tyo", lat: 36, lon: 140 },
  { name: "api-syd", lat: -34, lon: 151 },
  { name: "cache-bom", lat: 19, lon: 73 },
  { name: "web-iad", lat: 39, lon: -77 },
  { name: "ci-pdx", lat: 45, lon: -122 },
  { name: "api-gru", lat: -23, lon: -46 },
  { name: "backup-arn", lat: 59, lon: 18 },
  { name: "edge-cpt", lat: -34, lon: 18 },
  { name: "edge-dxb", lat: 25, lon: 55 },
];

/** Up to five example servers that share a hemisphere with the visitor without crowding each other. */
export function serversNear(origin: Vec) {
  const picked: { name: string; pos: Vec }[] = [];
  const candidates = SERVERS.map((s) => ({ name: s.name, pos: toVec(s.lat, s.lon) }))
    .map((s) => ({ ...s, angle: angleBetween(origin, s.pos) / RAD }))
    .filter((s) => s.angle > 20 && s.angle < 95)
    .sort((a, b) => a.angle - b.angle);
  for (const { name, pos } of candidates) {
    if (picked.length < 5 && picked.every((p) => angleBetween(p.pos, pos) > 18 * RAD)) picked.push({ name, pos });
  }
  return picked;
}
