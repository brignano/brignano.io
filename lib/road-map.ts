// The home page's traffic map (ADR-0019): dots are cars on Connecticut's
// highways. They drift in, settle on the roads, and keep driving. Red and amber
// stretches carry more cars than fit, so cars there bunch up and slow down.
import data from "@/lib/road-map-data.json";
import { ease, mix, seeded, startPicture, type Tones } from "@/lib/picture";
import { MAP_VIEW as V } from "@/lib/roads";

const CARS = 2600;
/** Seconds the dots take to find their road. */
const SETTLE = 1.6;

// [how full: "r" over all day, "a" over at rush hour, else fine; road; points]
type RawRoad = [string, string, [number, number][]];
const SPEED: Record<string, number> = { r: 4.5, a: 11 };
const FREE = 26;
const TONE: Record<string, keyof Tones> = { r: "danger", a: "attention" };

const rand = seeded(7);

const roads = (data.roads as unknown as RawRoad[]).map(([full, id, points]) => {
  const at = [0];
  for (let i = 1; i < points.length; i++)
    at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { id, points, at, len: at[at.length - 1], speed: SPEED[full] ?? FREE, tone: TONE[full] ?? "ink" };
});

// Gaps shrink as speed drops, so as many cars leave a jam as enter it.
const share = roads.map((r) => r.len / r.speed);
const total = share.reduce((a, b) => a + b, 0);
const cars: { road: (typeof roads)[number]; at: number; from: [number, number]; late: number }[] = [];
let given = 0;
roads.forEach((road, i) => {
  given += share[i];
  const start = cars.length;
  const n = Math.round((given / total) * CARS) - start;
  for (let k = 0; k < n; k++)
    cars.push({ road, at: k / n, from: [rand(), 0.05 + rand() * 0.9], late: rand() });
});

function place(road: (typeof roads)[number], d: number): [number, number] {
  let i = 1;
  while (i < road.at.length - 1 && road.at[i] < d) i++;
  const [a, b] = [road.points[i - 1], road.points[i]];
  const k = (d - road.at[i - 1]) / (road.at[i] - road.at[i - 1] || 1);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k)];
}

export function startRoadMap(canvas: HTMLCanvasElement) {
  const land = new Path2D(
    (data.land as number[][][]).map((ring) => `M${ring.map((p) => p.join(" ")).join("L")}Z`).join("")
  );
  let picked: string | null = null;

  const picture = startPicture(
    canvas,
    ({ c, w, tone, t, clock }) => {
      const k = w / V.w;
      c.save();
      c.scale(k, k);
      c.translate(-V.x, -V.y);
      c.strokeStyle = tone.ink;
      c.lineWidth = 1 / k;
      c.globalAlpha = 0.22;
      c.stroke(land);
      c.restore();

      const size = w > 500 ? 2.6 : 2.1;
      for (const { road, at, from, late } of cars) {
        const p = place(road, (at * road.len + clock * road.speed * 0.55) % road.len);
        let x = (p[0] - V.x) * k;
        let y = (p[1] - V.y) * k;
        if (t < SETTLE) {
          const e = ease((t - late * 0.35) / 0.9);
          x = mix(from[0] * w, x, e);
          y = mix(from[1] * V.h * k, y, e);
        }
        const dim = picked !== null && road.id !== picked;
        c.fillStyle = dim ? tone.ink : tone[road.tone];
        c.globalAlpha = dim ? 0.12 : road.tone === "ink" ? 0.85 : 1;
        c.fillRect(x - size / 2, y - size / 2, size, size);
      }
    },
    { intro: SETTLE }
  );

  return {
    ...picture,
    /** Dim every road but this one; null brings them all back. */
    pick(id: string | null) {
      picked = id;
      picture.redraw();
    },
  };
}
