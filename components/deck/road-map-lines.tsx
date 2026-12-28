import outline from "@/lib/road-map-outline.json";
import data from "@/lib/road-map-data.json";
import { MAP_VIEW as V } from "@/lib/roads";

type Point = [number, number];

/** Drops points that sit within half a unit (under a pixel) of a straight line. */
function simple(points: Point[]): Point[] {
  const [a, b] = [points[0], points[points.length - 1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0;
  let split = 0;
  points.forEach(([x, y], i) => {
    const off = len
      ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / len
      : Math.hypot(x - a[0], y - a[1]);
    if (off > far) [far, split] = [off, i];
  });
  return far < 0.5 ? [a, b] : [...simple(points.slice(0, split + 1)).slice(0, -1), ...simple(points.slice(split))];
}
const line = (points: Point[]) => `M${simple(points).map((p) => p.join(" ")).join("L")}`;

const land = (outline.land as Point[][]).map((ring) => `${line(ring)}Z`).join("");

const stretches = (data.roads as unknown as [string, string, Point[]][]).map(([, , points]) => points);
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Specks that touch no other road get no cars either (lib/road-map.ts). */
const speck = (points: Point[]) =>
  apart(points[0], points[points.length - 1]) < 6.5 &&
  !stretches.some((o) => o !== points && [o[0], o[o.length - 1]].some((p) => apart(p, points[0]) < 0.01 || apart(p, points[points.length - 1]) < 0.01));
const roads = stretches.filter((points) => !speck(points)).map(line).join("");

/**
 * Connecticut and its highways as faint lines, part of the page itself. They
 * show at once, so the signs never float on nothing while the cars load, and
 * the cars then settle on top (components/deck/traffic.tsx). Rendered on the
 * server: importing it from a client component would ship the outline twice.
 */
export default function RoadMapLines() {
  return (
    <svg
      viewBox={`${V.x} ${V.y} ${V.w} ${V.h}`}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full text-ink"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
    >
      <path d={land} opacity="0.22" vectorEffect="non-scaling-stroke" />
      <path d={roads} opacity="0.16" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
