// Driftwood's card on the home page (components/deck/driftwood.tsx): visitors stream into a website, the website is down, and
// they pile up behind it the way cars do. Undo the update and they pour through.
import { ease, mix, seeded, startPicture } from "@/lib/picture";

export const VIEW = { w: 400, h: 228 };
export const SITE: [number, number] = [206, 114];
export const PARTS: [string, number, number][] = [["Orders", 358, 34], ["Payments", 358, 114], ["Accounts", 358, 188]];
const LANES = 9;
const STEP = 2;
const GAP = 7.5;
const FAST = 74;

const bez = (a: number[], b: number[], c: number[], d: number[], q: number) => {
  const p = 1 - q;
  return [0, 1].map((i) => p * p * p * a[i] + 3 * p * p * q * b[i] + 3 * p * q * q * c[i] + q * q * q * d[i]);
};
type Lane = { points: number[][]; stop: number; dots: { s: number; lost: number }[]; wait: number };
const r = seeded(41);
const lanes: Lane[] = Array.from({ length: LANES }, (_, i) => {
  const [sx, sy] = SITE;
  const off = (i - (LANES - 1) / 2) * 4.6;
  const part = PARTS[i % 3];
  const curve: number[][] = [];
  const y0 = 36 + (i * 160) / (LANES - 1);
  for (let k = 0; k <= 60; k++) curve.push(bez([-6, y0], [62, y0], [70, sy + off], [128, sy + off], k / 60));
  curve.push([sx - 26, sy + off * 0.95]);
  const cut = curve.length - 1;
  curve.push([sx + 24, sy + off * 0.7]);
  const lane = off * 0.32;
  for (let k = 1; k <= 60; k++)
    curve.push(bez([sx + 24, sy + off * 0.7], [sx + 80, sy + off * 0.7], [part[1] - 70, part[2] + lane], [part[1] - 22, part[2] + lane], k / 60));
  // Even steps.
  const points: number[][] = [];
  let stop = 0;
  let left = 0;
  for (let k = 1; k < curve.length; k++) {
    const [a, b] = [curve[k - 1], curve[k]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; left < len; left += STEP) points.push([mix(a[0], b[0], left / len), mix(a[1], b[1], left / len)]);
    left -= len;
    if (k === cut) stop = points.length * STEP;
  }
  return { points, stop, dots: [], wait: r() };
});
const end = (l: Lane) => (l.points.length - 1) * STEP;
const spot = (l: Lane, s: number) => {
  const f = Math.max(0, Math.min(l.points.length - 1.001, s / STEP));
  const [a, b] = [l.points[Math.floor(f)], l.points[Math.floor(f) + 1]];
  return [mix(a[0], b[0], f % 1), mix(a[1], b[1], f % 1)];
};

export function startOutage(canvas: HTMLCanvasElement) {
  let down = true;
  const fill = () => {
    for (const l of lanes) {
      l.dots = [];
      for (let k = 0; k < 13 + Math.round(r() * 5); k++) l.dots.push({ s: l.stop - k * GAP, lost: 0 });
    }
  };
  fill();
  const step = (dt: number) => {
    for (const l of lanes) {
      l.wait -= dt;
      const ahead = l.dots.filter((d) => !d.lost);
      ahead.forEach((d, i) => {
        // Follow the one in front; slow down close to them.
        const front = i ? ahead[i - 1].s - GAP : down && d.s <= l.stop + 1 ? l.stop : Infinity;
        d.s += Math.max(0, Math.min(FAST, (front - d.s) * 5)) * dt;
      });
      // While it is down, whoever reaches the front gives up.
      if (down && l.wait < 0 && ahead[0] && ahead[0].s > l.stop - 1.5 && ahead[0].s < l.stop + 1) {
        ahead[0].lost = 0.001;
        l.wait = 1.1 + r() * 1.9;
      }
      for (const d of l.dots) if (d.lost) d.lost += dt * 2.6;
      l.dots = l.dots.filter((d) => d.lost < 1 && d.s < end(l));
      const last = l.dots[l.dots.length - 1];
      if (!last || last.s > (down ? 13 : 17) + r() * 9) l.dots.push({ s: 0, lost: 0 });
    }
  };
  const picture = startPicture(
    canvas,
    ({ c, w, tone }) => {
      const k = w / VIEW.w;
      c.save();
      c.scale(k, k);
      c.lineCap = c.lineJoin = "round";
      c.lineWidth = 1.1 / k;
      c.strokeStyle = tone.ink;
      c.globalAlpha = 0.15;
      for (const l of lanes) {
        c.beginPath();
        for (const [x, y] of l.points) c.lineTo(x, y);
        c.stroke();
      }
      c.restore();
      const size = w > 500 ? 3.4 : 2.7;
      for (const l of lanes)
        for (const d of l.dots) {
          const [x, y] = spot(l, d.s);
          // Backed up: red at the front, easing to ink where they still move.
          const stuck = down && d.s <= l.stop + 1 ? ease(1 - (l.stop - d.s) / 105) : 0;
          for (const [color, a] of [[tone.ink, 1 - stuck], [tone.danger, stuck]] as [string, number][]) {
            if (a <= 0) continue;
            c.globalAlpha = a * (1 - d.lost);
            c.fillStyle = color;
            c.beginPath();
            c.arc(x * k + d.lost * 5, y * k - d.lost * 9, size / 2, 0, 7);
            c.fill();
          }
        }
      c.globalAlpha = 1;
    },
    { step }
  );
  return {
    ...picture,
    set(broken: boolean) {
      if (broken && !down) fill();
      down = broken;
      picture.redraw();
    },
  };
}
