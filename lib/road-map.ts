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
type Stretch = [string, string, [number, number][]];
const SPEED: Record<string, number> = { r: 4.5, a: 11 };
const FREE = 26;
const TONE: Record<string, keyof Tones> = { r: "danger", a: "attention" };
/** A clear gap shorter than this (under two miles) inside a full stretch is drawn
 *  as full: at this size it is one dark dot blinking in a red line. */
const GAP = 6;

const rand = seeded(7);

/** A road from end to end: its points, when a car reaches each one, and the
 *  colour from each point to the next. */
type Road = { id: string; points: [number, number][]; at: number[]; tones: (keyof Tones)[] };

const span = (a: number[], b: number[]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const meets = (a?: Stretch, b?: Stretch) => {
  if (!a || !b || a[1] !== b[1]) return false;
  return span(a[2][a[2].length - 1], b[2][0]) < 0.01;
};

// Stretches that meet become one road, so cars drive on through instead of
// starting over at every seam. Timing by seconds, not distance, makes them
// bunch up where they slow down: as many leave a jam as enter it.
const stretches = data.roads as unknown as Stretch[];
const all: Road[] = [];
stretches.forEach((stretch, i) => {
  const [full, id, points] = stretch;
  const [before, after] = [stretches[i - 1], stretches[i + 1]];
  const len = points.reduce((sum, p, k) => (k ? sum + span(points[k - 1], p) : 0), 0);
  const inFull = !TONE[full] && len < GAP && meets(before, stretch) && meets(stretch, after) && TONE[before[0]] && TONE[after[0]];
  const kind = inFull ? before[0] : full;
  if (!meets(before, stretch)) all.push({ id, points: [points[0]], at: [0], tones: [] });
  const road = all[all.length - 1];
  for (let k = 1; k < points.length; k++) {
    road.points.push(points[k]);
    road.at.push(road.at[road.at.length - 1] + span(points[k - 1], points[k]) / (SPEED[kind] ?? FREE));
    road.tones.push(TONE[kind] ?? "ink");
  }
});

const end = (road: Road) => road.at[road.at.length - 1];
/** Scraps that touch nothing would be a speck with one car going round. */
const roads = all.filter((road) => end(road) > 0.25);
const total = roads.reduce((sum, road) => sum + end(road), 0);
/** `i` is the piece of road the car was last on, so finding it again is quick. */
const cars: { road: Road; start: number; i: number; from: [number, number]; late: number }[] = [];
let given = 0;
for (const road of roads) {
  given += end(road);
  const first = cars.length;
  const n = Math.round((given / total) * CARS) - first;
  for (let k = 0; k < n; k++)
    cars.push({ road, start: (k / n) * end(road), i: 1, from: [rand(), 0.05 + rand() * 0.9], late: rand() });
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
      for (const car of cars) {
        const { road, from, late } = car;
        const now = (car.start + clock * 0.55) % end(road);
        if (road.at[car.i - 1] > now) car.i = 1;
        while (car.i < road.at.length - 1 && road.at[car.i] < now) car.i++;
        const [a, b] = [road.points[car.i - 1], road.points[car.i]];
        const q = (now - road.at[car.i - 1]) / (road.at[car.i] - road.at[car.i - 1] || 1);
        const color = road.tones[car.i - 1];
        let x = (mix(a[0], b[0], q) - V.x) * k;
        let y = (mix(a[1], b[1], q) - V.y) * k;
        if (t < SETTLE) {
          const e = ease((t - late * 0.35) / 0.9);
          x = mix(from[0] * w, x, e);
          y = mix(from[1] * V.h * k, y, e);
        }
        const dim = picked !== null && road.id !== picked;
        c.fillStyle = dim ? tone.ink : tone[color];
        c.globalAlpha = dim ? 0.12 : color === "ink" ? 0.85 : 1;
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
