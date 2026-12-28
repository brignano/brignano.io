// The mountain at the end of the home page (ADR-0019). A snowboarder rides from
// the summit through the trees and out of the picture, and a climber works up a
// desert rock face on a rope. Snow and firs stay on the snowboarder's side; the
// climber's side is dry, with Joshua trees and boulders. Everything is drawn from the few points below, so it
// fits any width. Tapping the picture sends the snowboarder back to the top.
import { ease, mix, seeded, startPicture, type Tones } from "@/lib/picture";

type Point = [number, number];
type Ctx = CanvasRenderingContext2D;

/** Seconds the mountain takes to rise. */
const RISE = 1.6;
/** Moves at once, then settles, so nobody arrives at an empty picture. */
const settle = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
/** Contour lines, from the skyline down to the front. */
const ROWS = 20;

/** The skyline: across (0 is the summit) and up (1 is the summit). */
const SKYLINE: Point[] = [
  // Desert: low, flat-topped mesas.
  [-3, 0.24], [-2.62, 0.25], [-2.57, 0.42], [-2.2, 0.43], [-2.14, 0.24], [-1.7, 0.2], [-1.45, 0.21],
  [-1.41, 0.36], [-1.12, 0.37], [-1.07, 0.22], [-0.8, 0.18], [-0.6, 0.2],
  // The rock face, straight up.
  [-0.455, 0.2], [-0.445, 0.68],
  [-0.4, 0.7], [-0.27, 0.52], [-0.17, 0.7], [-0.1, 0.78], [-0.045, 0.95], [0, 1], [0.05, 0.93],
  [0.12, 0.77], [0.19, 0.69], [0.25, 0.71], [0.42, 0.42], [0.6, 0.55], [0.85, 0.28], [1.1, 0.44],
  [1.5, 0.2], [2.2, 0.4], [3, 0.2],
];
/** Where the snow starts, from the notch in the skyline down: left of it is dry
 *  rock, then desert. Across and up, like the skyline. */
const SNOW_EDGE: Point[] = [
  [-0.27, 0.5], [-0.285, 0.43], [-0.278, 0.35], [-0.3, 0.27], [-0.296, 0.19], [-0.318, 0.1], [-0.3, 0.02], [-0.25, -0.2],
];
/** The rock's foot, then its cracks and ledges. */
const ROCK_LINES: Point[][] = [
  [[-0.455, 0.2], [-0.425, 0.165], [-0.385, 0.155], [-0.35, 0.115], [-0.318, 0.1]],
  [[-0.392, 0.68], [-0.398, 0.58], [-0.382, 0.5], [-0.39, 0.4], [-0.372, 0.33], [-0.378, 0.24]],
  [[-0.39, 0.4], [-0.415, 0.35], [-0.419, 0.27]],
  [[-0.382, 0.5], [-0.352, 0.46], [-0.345, 0.38]],
  [[-0.449, 0.47], [-0.428, 0.455]],
  [[-0.318, 0.42], [-0.328, 0.34], [-0.316, 0.27]],
];
/** Along the bottom edge: across, down, size. */
const FIRS = [
  [0.3, 1, 1.15], [0.37, 0.985, 1.35], [0.45, 1.005, 1], [0.53, 0.99, 1.3], [0.7, 1, 1.1], [0.78, 0.99, 1.3],
];
const JOSHUA_TREES = [
  [-2.45, 0.97, 1.2], [-2.05, 0.93, 0.85], [-1.7, 0.98, 1.35], [-1.33, 0.93, 0.9], [-1.16, 0.985, 1.3],
  [-0.83, 0.94, 0.95], [-0.54, 0.975, 1.3],
];
const BOULDERS = [
  [-2.25, 0.96, 0.5], [-1.52, 0.95, 0.42], [-1, 0.97, 0.6], [-0.94, 0.975, 0.36], [-0.69, 0.985, 0.34],
  [-0.415, 0.965, 0.62], [-0.355, 0.975, 0.38],
];

/** A rough edge that is the same every time. */
const rough = (u: number, s: number, a: number) =>
  (a * (Math.sin(u * s) + 0.6 * Math.sin(u * s * 2.3 + 1) + 0.35 * Math.sin(u * s * 5.1 + 2))) / 1.95;

function snowEdge(up: number) {
  for (let i = 1; i < SNOW_EDGE.length; i++) {
    const [a, b] = [SNOW_EDGE[i - 1], SNOW_EDGE[i]];
    if (up >= b[1]) return mix(b[0], a[0], Math.min(1, (up - b[1]) / (a[1] - b[1])));
  }
  return SNOW_EDGE[SNOW_EDGE.length - 1][0];
}

function skyline(u: number) {
  let y = SKYLINE[SKYLINE.length - 1][1];
  for (let i = 1; i < SKYLINE.length; i++)
    if (u <= SKYLINE[i][0]) {
      const [a, b] = [SKYLINE[i - 1], SKYLINE[i]];
      y = mix(a[1], b[1], (u - a[0]) / (b[0] - a[0]));
      break;
    }
  return y + rough(u, 34, 0.018);
}

/* ── The scene at one size ───────────────────────────────────────────────── */

type Scene = {
  w: number;
  h: number;
  big: boolean;
  unit: number;
  cx: number;
  top: (x: number) => number;
  dots: { x: number; y: number; row: number }[];
  rock: Point[][];
  /** The run, one point per pixel travelled: x, y and how tall the rider is. */
  run: [number, number, number][];
  trees: { x: number; y: number; size: number }[];
};

function buildScene(w: number, h: number): Scene {
  const big = w > 700;
  const unit = big ? h * 1.3 : Math.min(w, 460);
  const cx = w * 0.62;
  const y0 = h * (w > 1100 ? 0.13 : 0.3);
  const y1 = h * (big ? 0.9 : 0.88);
  const top = (x: number) => y1 - (y1 - y0) * skyline((x - cx) / unit);

  // Dots at even steps along each contour.
  const dots: Scene["dots"] = [];
  const n = Math.ceil(w / 2);
  const r = seeded(11);
  for (let row = 0; row < ROWS; row++) {
    const f = row / (ROWS - 1);
    const line = (x: number) =>
      mix(top(x), h * 1.02, Math.pow(f, 0.92)) +
      rough(((x - cx) / unit) * 2 + row * 1.3, 9, h * 0.012) * Math.sin(f * Math.PI);
    let px = 0;
    let py = line(0);
    let gone = 0;
    let next = 0;
    for (let i = 1; i <= n; i++) {
      const x = (i / n) * w;
      const y = line(x);
      const len = Math.hypot(x - px, y - py);
      while (next < gone + len) {
        const q = (next - gone) / len;
        const at = mix(px, x, q);
        const down = mix(py, y, q);
        // Dotted contours mean snow. They stop at the rock and, below it, a
        // little unevenly where the sand begins. The desert has none.
        const up = (y1 - down) / (y1 - y0);
        const past = (at - cx) / unit - snowEdge(up);
        const snow = past > (up > 0.1 ? 0.008 : 0.02 + 0.02 * Math.sin(row * 2.4));
        if (!row || (snow && (len < (4 * w) / n || r() < 0.45)))
          dots.push({ x: at, y: down, row });
        next += row ? mix(3, 7.5, r()) * (1 + row * 0.03) : 1.7;
      }
      gone += len;
      px = x;
      py = y;
    }
  }

  const place = ([u, up]: Point): Point => [cx + u * unit, y1 - (y1 - y0) * up];
  const rock = [SNOW_EDGE.filter(([, up]) => up >= 0.1), ...ROCK_LINES].map((line) => line.map(place));
  rock[0][0] = [cx - 0.27 * unit, top(cx - 0.27 * unit)];
  rock[1][0] = [cx - 0.457 * unit, top(cx - 0.457 * unit)];

  const run = buildRun(w, h, big, unit, cx, y0);
  return { w, h, big, unit, cx, top, dots, rock, run, trees: buildTrees(w, h, big, unit, cx, top, run) };
}

/** Linked turns that open up as they come closer, then out to the right. */
function buildRun(w: number, h: number, big: boolean, unit: number, cx: number, summit: number) {
  const from = summit + unit * 0.035;
  const to = h * (big ? 0.87 : 0.86);
  const path: Point[] = [];
  for (let i = 0; i <= 700; i++) {
    const q = i / 700;
    path.push([
      cx + unit * (0.012 - 0.008 * q) + unit * (0.022 + 0.125 * q) * Math.sin(Math.PI * 6 * Math.pow(q, 0.72)),
      mix(from, to, Math.pow(q, 1.12)),
    ]);
  }
  let [x, y] = path[700];
  let d = Math.atan2(y - path[699][1], x - path[699][0]);
  while (x < w + 60) {
    d += (0.1 - d) * 0.02;
    x += Math.cos(d) * 1.5;
    y += Math.sin(d) * 1.5;
    path.push([x, y]);
  }
  // Even steps, so speed is steady; and far away is small.
  const [far, near] = big ? [15, 38] : [12, 29];
  const run: Scene["run"] = [];
  let left = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; left < len; left += 1) {
      const py = mix(a[1], b[1], left / len);
      run.push([mix(a[0], b[0], left / len), py, mix(far, near, Math.min(1, (py - from) / (to - from)))]);
    }
    left -= len;
  }
  return run;
}

/** The woods the run goes through. A tree never stands on the track. */
function buildTrees(w: number, h: number, big: boolean, unit: number, cx: number, top: Scene["top"], run: Scene["run"]) {
  const trees: Scene["trees"] = [];
  const r = seeded(29);
  const [from, to] = [run[0][1], h * (big ? 0.87 : 0.86)];
  for (let i = 0; i < 900 && trees.length < (big ? 26 : 19); i++) {
    const q = 0.26 + 0.72 * r();
    const y = mix(from, to, q);
    const tall = mix(big ? 15 : 12, big ? 38 : 29, q);
    const x = cx + unit * (r() - 0.5) * (0.16 + 0.62 * q);
    const size = tall * (1.35 + 0.55 * r());
    if (top(x) > y - size * 1.05 || x > w + 10 || x < cx - unit * 0.22) continue;
    let gap = Infinity;
    for (let k = 0; k < run.length; k += 4)
      if (Math.abs(run[k][1] - y) < tall * 0.55) gap = Math.min(gap, Math.abs(run[k][0] - x));
    if (gap < tall * 0.95 || gap > tall * 4.6) continue;
    if (trees.some((o) => Math.abs(o.x - x) < tall * 1.15 && Math.abs(o.y - y) < tall * 1.1)) continue;
    trees.push({ x, y, size });
  }
  return trees.sort((a, b) => a.y - b.y);
}

/* ── Drawing ─────────────────────────────────────────────────────────────── */

function drawTree(c: Ctx, x: number, y: number, s: number) {
  const tiers = [1, 2, 3, 4].map((i) => [s * (0.07 + 0.065 * i), y - s + s * 0.23 * i]);
  c.beginPath();
  c.moveTo(x, y - s);
  for (const [half, at] of tiers) {
    c.lineTo(x + half, at);
    c.lineTo(x + half * 0.45, at - s * 0.02);
  }
  c.lineTo(x + s * 0.04, y - s * 0.06);
  c.lineTo(x + s * 0.04, y);
  c.lineTo(x - s * 0.04, y);
  c.lineTo(x - s * 0.04, y - s * 0.06);
  for (const [half, at] of tiers.reverse()) {
    c.lineTo(x - half * 0.45, at - s * 0.02);
    c.lineTo(x - half, at);
  }
  c.closePath();
  c.fill();
}

/** A Joshua tree: a short trunk that forks, with a spiky tuft on every end. */
const JOSHUA: Point[][] = [
  [[0, 0], [0.01, -0.22], [-0.02, -0.42]],
  [[-0.02, -0.42], [-0.16, -0.55], [-0.2, -0.74]],
  [[-0.02, -0.42], [0.04, -0.62], [0.02, -0.86]],
  [[0.01, -0.3], [0.17, -0.42], [0.24, -0.62]],
  [[0.17, -0.42], [0.34, -0.47]],
  [[-0.16, -0.55], [-0.34, -0.6]],
];
function drawJoshuaTree(c: Ctx, x: number, y: number, s: number) {
  c.lineCap = c.lineJoin = "round";
  JOSHUA.forEach((branch, i) => {
    c.lineWidth = s * (i ? 0.065 : 0.095);
    c.beginPath();
    for (const [bx, by] of branch) c.lineTo(x + bx * s, y + by * s);
    c.stroke();
    if (!i) return;
    const [[ax, ay], [bx, by]] = branch.slice(-2);
    const up = Math.atan2(by - ay, bx - ax);
    c.lineWidth = Math.max(0.8, s * 0.028);
    c.beginPath();
    for (let k = -5; k <= 5; k++) {
      const a = up + k * 0.36;
      const long = s * (0.17 - Math.abs(k) * 0.008);
      c.moveTo(x + bx * s, y + by * s);
      c.lineTo(x + bx * s + Math.cos(a) * long, y + by * s + Math.sin(a) * long);
    }
    c.stroke();
  });
}

function drawBoulder(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  for (const [bx, by] of [[-0.6, 0], [-0.62, -0.28], [-0.4, -0.58], [-0.05, -0.7], [0.32, -0.58], [0.58, -0.3], [0.6, 0]])
    c.lineTo(x + bx * s, y + by * s);
  c.closePath();
  c.fill();
}

// People are joints, one unit tall, with the feet at 0,0.
const JOINTS = ["bb", "bf", "kb", "kf", "hip", "neck", "sb", "sf", "eb", "ef", "hb", "hf", "head"] as const;
type Joint = (typeof JOINTS)[number]; // b/k/s/e/h + b/f: back or front boot, knee, shoulder, elbow, hand
type Pose = Record<Joint, Point>;

/** The snowboarder riding across the hill, and coming straight at you. */
const ACROSS: Pose = {
  bb: [-0.27, -0.07], bf: [0.27, -0.07], kb: [-0.25, -0.3], kf: [0.3, -0.31], hip: [-0.06, -0.46],
  neck: [0.05, -0.77], sb: [-0.09, -0.74], sf: [0.17, -0.72], eb: [-0.31, -0.66], ef: [0.35, -0.58],
  hb: [-0.47, -0.75], hf: [0.53, -0.6], head: [0.13, -0.92],
};
const TOWARD: Pose = {
  bb: [-0.06, -0.1], bf: [0.06, -0.04], kb: [-0.14, -0.31], kf: [0.13, -0.29], hip: [0, -0.46],
  neck: [0, -0.77], sb: [-0.14, -0.73], sf: [0.14, -0.73], eb: [-0.33, -0.62], ef: [0.33, -0.6],
  hb: [-0.47, -0.7], hf: [0.46, -0.68], head: [0, -0.92],
};

/** `facing` is which way the goggles point, -1 to 1; 0 draws none. */
function drawPerson(c: Ctx, size: number, pose: Pose, tone: Tones, facing: number) {
  const limb = (width: number, ...joints: Joint[]) => {
    c.lineWidth = width * size;
    c.beginPath();
    for (const j of joints) c.lineTo(pose[j][0] * size, pose[j][1] * size);
    c.stroke();
  };
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = tone.ink;
  limb(0.17, "bb", "kb", "hip");
  limb(0.17, "bf", "kf", "hip");
  c.strokeStyle = c.fillStyle = tone.mark;
  limb(0.115, "sb", "eb", "hb");
  limb(0.115, "sf", "ef", "hf");
  // The jacket, wider at the hem.
  c.lineWidth = 0.1 * size;
  c.beginPath();
  for (const [j, dx, dy] of [["sb", 0, 0], ["neck", 0, -0.03], ["sf", 0, 0], ["hip", 0.13, 0.03], ["hip", -0.12, 0.04]] as [Joint, number, number][])
    c.lineTo((pose[j][0] + dx) * size, (pose[j][1] + dy) * size);
  c.closePath();
  c.fill();
  c.stroke();
  const [hx, hy] = pose.head;
  c.fillStyle = tone.ink;
  c.beginPath();
  c.arc(hx * size, hy * size, 0.115 * size, 0, 7);
  c.fill();
  if (facing && size > 16) {
    c.strokeStyle = tone.bg;
    c.lineWidth = 0.055 * size;
    c.beginPath();
    c.moveTo((hx + facing * 0.03 - 0.05) * size, (hy + 0.005) * size);
    c.lineTo((hx + facing * 0.03 + 0.06) * size, (hy + 0.005) * size);
    c.stroke();
  }
}

const at = (run: Scene["run"], s: number) => run[Math.max(0, Math.min(run.length - 1, Math.round(s)))];
function heading(run: Scene["run"], s: number) {
  const [a, b] = [at(run, s - 5), at(run, s + 5)];
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
}
/** How hard the turn is, -1 to 1, averaged so the body moves smoothly. */
function bend(run: Scene["run"], s: number) {
  let v = 0;
  for (let i = -3; i <= 3; i++) v += heading(run, s + i * 4 + 6) - heading(run, s + i * 4 - 6);
  return Math.max(-1, Math.min(1, (v / 84) * at(run, s)[2] * 1.5));
}

/** A jump: how far through it (0 to 1) and which trick. */
type Jump = { p: number; trick: number; from: number };
/** Straight air with a grab, a full spin, a backflip: a new one each tap. */
const TRICKS = 3;
const lift = (j: Jump | null) => (j ? 4 * j.p * (1 - j.p) : 0);

function drawRider(c: Ctx, run: Scene["run"], s: number, tone: Tones, jump: Jump | null) {
  const [x, y, size] = at(run, s);
  const d = heading(run, s);
  const high = lift(jump);
  const turned = jump?.trick === 1 ? 2 * Math.PI * ease(jump.p) : 0;
  const across = Math.cos(d + turned);
  const toward = 1 - Math.abs(across);
  const turn = bend(run, s) * (1 - high);
  const tuck = jump ? ease(high * 1.3) : 0;
  const crouch = 1 - 0.16 * Math.abs(turn) - 0.16 * tuck;
  // The board follows the track, and looks shorter when it points at you.
  const bx = across * 0.66;
  const by = Math.sin(d) * 0.3;
  const pose = {} as Pose;
  for (const j of JOINTS)
    pose[j] = [
      ACROSS[j][0] * across + TOWARD[j][0] * toward,
      (ACROSS[j][1] * Math.abs(across) + TOWARD[j][1] * toward) * crouch,
    ];
  for (const j of ["bb", "bf"] as const)
    pose[j] = [pose[j][0], pose[j][1] + ((by * pose[j][0]) / 0.66 / Math.max(0.35, Math.abs(across))) * 0.6];

  // In the air: knees up, one hand down to the board, the other thrown back.
  if (tuck) {
    const to = (j: Joint, px: number, py: number) =>
      (pose[j] = [mix(pose[j][0], px * Math.sign(across || 1), tuck), mix(pose[j][1], py, tuck)]);
    to("hip", -0.1, -0.36);
    to("kb", -0.27, -0.33);
    to("kf", 0.28, -0.36);
    if (jump!.trick !== 1) {
      to("ef", 0.3, -0.4);
      to("hf", 0.16, -0.12);
      to("eb", -0.32, -0.8);
      to("hb", -0.46, -1);
    }
  }

  const alpha = c.globalAlpha;
  if (high) {
    c.fillStyle = tone.ink;
    c.globalAlpha = alpha * 0.28 * (1 - 0.5 * high);
    c.beginPath();
    c.ellipse(x, y, size * 0.4 * (1 - 0.35 * high), size * 0.07, 0, 0, 7);
    c.fill();
    c.globalAlpha = alpha;
  }
  c.save();
  c.translate(x, y - high * size * 1.75);
  if (jump?.trick === 2) {
    c.translate(0, -size * 0.45);
    c.rotate(-2 * Math.PI * ease(jump.p) * Math.sign(Math.cos(d)));
    c.translate(0, size * 0.45);
  }
  c.strokeStyle = tone.ink;
  c.lineCap = "round";
  c.lineWidth = 0.085 * size;
  c.beginPath();
  c.moveTo(-bx * size, (-by - 0.05) * size);
  c.quadraticCurveTo(0, 0.03 * size, bx * size, (by - 0.05) * size);
  c.stroke();
  // Lean into the turn.
  c.rotate(-turn * 0.5);
  drawPerson(c, size, pose, tone, across);
  c.restore();
}

const MOVE = 1.15;
const REST = 5;
/** Holds lost in a slip, and seconds until they are climbing again. */
const LOST = 5;
const SLIP = 2.1;
const FALL = 0.42;

function face(s: Scene) {
  const size = s.big ? 31 : 23;
  const wall = s.cx - 0.45 * s.unit;
  const top = s.top(s.cx - 0.435 * s.unit);
  const foot = s.top(wall - 6) - 2;
  const height = foot - top - size * 0.55;
  return { size, wall, top, foot, height, moves: Math.max(5, Math.round(height / (size * 0.36))) };
}
const blend = (a: Pose, b: Pose, e: number) =>
  Object.fromEntries(JOINTS.map((j) => [j, [mix(a[j][0], b[j][0], e), mix(a[j][1], b[j][1], e)]])) as Pose;

/** Holding on, `e` of the way from one hold to the next. */
const climbing = (e: number): Pose => ({
  bb: [0.24, mix(0, -0.26, e) - 0.04], kb: [-0.04, mix(-0.22, -0.46, e)],
  bf: [0.24, mix(-0.26, 0, e) - 0.04], kf: [-0.04, mix(-0.46, -0.22, e)],
  hip: [-0.1, -0.44], neck: [-0.03, -0.76], sb: [-0.07, -0.73], sf: [0.02, -0.74],
  eb: [0.06, mix(-0.92, -0.7, e)], hb: [0.24, mix(-1.12, -0.86, e)],
  ef: [0.1, mix(-0.7, -0.92, e)], hf: [0.24, mix(-0.86, -1.12, e)], head: [-0.02, -0.93],
});
/** Sitting in the harness, feet to the wall. */
const hanging = (push: number): Pose => ({
  bb: [0.24, -0.5], kb: [0.02, -0.5], bf: [0.24, -0.36], kf: [0.02, -0.42],
  hip: [-0.2 - push, -0.38], neck: [-0.3 - push, -0.7], sb: [-0.32 - push, -0.67], sf: [-0.24 - push, -0.68],
  eb: [-0.16 - push, -0.58], hb: [-0.04 - push * 0.6, -0.72],
  ef: [-0.14 - push, -0.5], hf: [-0.06 - push * 0.6, -0.42], head: [-0.3 - push, -0.87],
});
/** Off the wall, arms up, legs loose. */
const FALLING: Pose = {
  bb: [-0.02, -0.02], kb: [0.02, -0.26], bf: [0.24, -0.1], kf: [0.16, -0.32],
  hip: [-0.06, -0.46], neck: [-0.1, -0.77], sb: [-0.2, -0.74], sf: [0, -0.74],
  eb: [-0.36, -0.88], hb: [-0.38, -1.1], ef: [0.14, -0.9], hf: [0.24, -1.1], head: [-0.13, -0.93],
};
type Climb = { t: number; slip: { p: number; from: number; to: number; hands: number } | null };
/** Which hold they are leaving, how far to the next, and which hand leads. */
function hold(t: number) {
  const n = Math.floor(t / MOVE);
  const k = ease((t / MOVE - n) * 1.7);
  return { up: n + k, e: n % 2 ? 1 - k : k };
}

/** Up the face one hold at a time, then lowered back down on the rope. */
function drawClimber(c: Ctx, s: Scene, climb: Climb, calm: boolean, tone: Tones, alpha: number) {
  const { size, wall, top, foot, height, moves } = face(s);
  const t = calm ? moves * 0.7 : climb.t;
  let up: number;
  let pose: Pose;
  let out = 0; // how far they swing off the wall
  let dip = 0; // the rope's stretch
  if (climb.slip) {
    const { p, from, to, hands } = climb.slip;
    const down = Math.min(1, p / FALL);
    up = mix(from, to, down * down) / moves;
    const q = Math.max(0, p - FALL);
    dip = Math.sin(q * 11) * Math.exp(-q * 4) * 0.34;
    out = 0.95 * Math.sin(Math.min(1, p / 1.5) * Math.PI) * Math.min(1, p * 4);
    pose = blend(climbing(hands), FALLING, ease(p / 0.16));
    pose = blend(pose, hanging(0.06), ease((p - FALL) / 0.4));
    pose = blend(pose, climbing(to % 2), ease((p - 1.55) / 0.5));
  } else if (t < moves * MOVE) {
    const at = hold(t);
    up = at.up / moves;
    pose = climbing(at.e);
  } else {
    const q = Math.min(1, (t - moves * MOVE - 0.5) / 3.8);
    up = 1 - ease(q);
    pose = hanging(Math.abs(Math.sin(q * 9)) * 0.12);
  }
  const x = wall - size * (0.25 + out);
  const y = foot - height * up + dip * size;
  c.strokeStyle = c.fillStyle = tone.ink;
  // Grit from the hold that gave way.
  if (climb.slip) {
    const { p, from } = climb.slip;
    const y0 = foot - (height * from) / moves - size;
    for (let i = 0; i < 9; i++) {
      c.globalAlpha = Math.max(0, 0.8 - p) * alpha;
      const v = 0.4 + ((i * 37) % 10) / 10;
      c.fillRect(wall - p * size * v * 1.6, y0 + (p * p * 5.5 - p * v) * size, size * 0.07, size * 0.07);
    }
  }
  c.globalAlpha = 0.7 * alpha;
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(wall + 4, top);
  c.lineTo(x + pose.hip[0] * size, y + pose.hip[1] * size);
  c.stroke();
  c.globalAlpha = alpha;
  c.save();
  c.translate(x, y);
  drawPerson(c, size, pose, tone, 0);
  c.restore();
  c.globalAlpha = 1;
}

/** Snow thrown up where the board leaves the ground, and where it lands. */
type Puff = { x: number; y: number; size: number; age: number; big: number };
function drawPuffs(c: Ctx, puffs: Puff[], bits: number[][], tone: Tones) {
  c.fillStyle = tone.ink;
  for (const { x, y, size, age, big } of puffs)
    for (const [a, b, d] of bits.slice(0, 34)) {
      const out = (a - 0.5) * 2;
      const e = 1 - Math.pow(1 - age, 2);
      c.globalAlpha = (1 - age) * 0.9;
      const dot = Math.max(1, size * (0.045 + d * 0.04));
      c.fillRect(x + out * e * size * 1.25 * big, y - (4 * age * (1 - age) * (0.25 + b * 0.8) * (1 - out * out * 0.5)) * size * big, dot, dot);
    }
  c.globalAlpha = 1;
}

/** Snow comes off the edge to the outside of the turn, where the board was. */
function drawSpray(c: Ctx, run: Scene["run"], s: number, clock: number, bits: number[][], tone: Tones) {
  c.fillStyle = tone.ink;
  for (const [a, b, d, e] of bits.slice(0, 70)) {
    const age = (a + clock * 1.7) % 1;
    const o = s - age * at(run, s)[2] * 2.6;
    if (o < 8) continue;
    const turn = bend(run, o);
    const hard = Math.abs(turn);
    if (hard < 0.12 || b > hard * 1.3) continue;
    const [x, y, size] = at(run, o);
    const away = heading(run, o) - (Math.PI / 2) * Math.sign(turn);
    const far = age * size * (0.35 + d * 0.9) * hard;
    const dot = Math.max(1, size * 0.055);
    c.globalAlpha = (1 - age) * 0.85;
    c.fillRect(x + Math.cos(away) * far, y + Math.sin(away) * far * 0.5 - age * (1 - age) * size * (0.7 + 1.5 * e) * hard, dot, dot);
  }
  c.globalAlpha = 1;
}

/* ── Putting it on the page ──────────────────────────────────────────────── */

export function startMountain(canvas: HTMLCanvasElement) {
  const r = seeded(7);
  const bits = Array.from({ length: 170 }, () => [r(), r(), r(), r()]);
  let scene: Scene | null = null;
  // The risen mountain, drawn once per size and theme.
  let still: HTMLCanvasElement | null = null;
  let stillInk = "";
  let gone = 0; // how far down the run
  let resting = 0; // seconds since the rider left the picture
  let jump: Jump | null = null;
  let trick = 0;
  let queued = false; // tapped in mid-air: go again on landing
  let gaps: [number, number][] = []; // no track in the snow under a jump
  let puffs: Puff[] = [];
  const climb: Climb = { t: MOVE * 5.2, slip: null };
  const leave = () => {
    const [x, y, size] = at(scene!.run, gone);
    puffs.push({ x, y, size, age: 0, big: 0.75 });
    jump = { p: 0, trick: trick++ % TRICKS, from: gone };
  };

  const land = (c: Ctx, s: Scene, tone: Tones, rise: number) => {
    const size = s.big ? 1.9 : 1.5;
    c.fillStyle = tone.ink;
    for (const { x, y, row } of s.dots) {
      const e = rise >= 1 ? 1 : settle(rise * 1.4 - (Math.abs(x - s.cx) / s.w) * 0.35 - (row / ROWS) * 0.1);
      c.globalAlpha = row ? 0.42 : 0.95;
      c.fillRect(x - size / 2, mix(s.h * (0.86 + row * 0.007), y, e) - size / 2, size, size);
    }
    // The foot and the snow's edge are firm; the cracks are lighter.
    c.strokeStyle = tone.ink;
    c.lineCap = c.lineJoin = "round";
    s.rock.forEach((line, i) => {
      c.globalAlpha = ease(rise * 3 - 2) * (i < 2 ? 0.8 : 0.5);
      c.lineWidth = i < 2 ? size * 0.8 : 1.1;
      c.beginPath();
      for (const [x, y] of line) c.lineTo(x, y);
      c.stroke();
    });
    c.globalAlpha = 1;
  };

  const picture = startPicture(
    canvas,
    ({ c, w, h, tone, t, clock, calm }) => {
      if (!scene || scene.w !== w || scene.h !== h) {
        scene = buildScene(w, h);
        still = null;
      }
      const s = scene;
      const risen = t >= RISE;
      if (!risen) land(c, s, tone, t / RISE);
      else {
        if (!still || stillInk !== tone.ink) {
          still = document.createElement("canvas");
          still.width = canvas.width;
          still.height = canvas.height;
          stillInk = tone.ink;
          const b = still.getContext("2d")!;
          b.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
          land(b, s, tone, 1);
        }
        c.drawImage(still, 0, 0, w, h);
      }

      c.fillStyle = tone["ink-soft"];
      c.globalAlpha = ease(t - 0.8);
      c.strokeStyle = tone["ink-soft"];
      const size = s.big ? 46 : 30;
      for (const [u, v, k] of FIRS) drawTree(c, s.cx + u * s.unit, h * v + 2, k * size);
      for (const [u, v, k] of BOULDERS) drawBoulder(c, s.cx + u * s.unit, h * v, k * size);
      for (const [u, v, k] of JOSHUA_TREES) drawJoshuaTree(c, s.cx + u * s.unit, h * v, k * size);

      // Snow falls on the snowboarder's side only.
      const dry = s.cx - 0.29 * s.unit;
      c.fillStyle = tone.ink;
      for (const [a, b, d, e] of bits.slice(0, s.big ? 110 : 60)) {
        const near = d * 0.6 + 0.4;
        const flake = (s.big ? 1.9 : 1.5) * near * 1.2;
        c.globalAlpha = 0.32 * near;
        const across = (b + Math.sin(clock * 0.4 + e * 90) * 0.008 + clock * 0.004) % 1;
        c.fillRect(dry + across * (w - dry), ((a + clock * 0.056 * near) % 1) * h, flake, flake);
      }

      const trees = (from: number, to: number) => {
        c.globalAlpha = ease((t - RISE + 0.6) / 0.6);
        for (const tree of s.trees) {
          if (tree.y <= from || tree.y > to) continue;
          c.fillStyle = tone.bg;
          drawTree(c, tree.x, tree.y + 1, tree.size * 1.1);
          c.fillStyle = tone.slate;
          drawTree(c, tree.x, tree.y, tree.size);
        }
        c.globalAlpha = 1;
      };
      if (!risen) return trees(-1, Infinity);
      // The people fade in once there is something to stand on.
      const here = ease((t - RISE) / 0.5);
      drawClimber(c, s, climb, calm, tone, here);

      const end = s.run.length - 1;
      const now = Math.min(calm ? end * 0.62 : gone, end);
      const fade = Math.max(0, 1 - resting / 1.6);
      c.strokeStyle = tone.ink;
      c.lineCap = "round";
      for (let i = 0; i < now; i += 10) {
        if ((jump && i > jump.from) || gaps.some(([a, b]) => i > a && i < b)) continue;
        const [a, b] = [at(s.run, i), at(s.run, Math.min(now, i + 10))];
        c.globalAlpha = fade * mix(0.22, 0.7, Math.max(0, 1 - (now - i) / 500));
        c.lineWidth = a[2] * 0.06;
        c.beginPath();
        c.moveTo(a[0], a[1]);
        c.lineTo(b[0], b[1]);
        c.stroke();
      }
      drawPuffs(c, puffs, bits, tone);
      if (now >= end) return trees(-1, Infinity);
      // Trees uphill of the rider stand behind them, the rest in front.
      const y = at(s.run, now)[1];
      trees(-1, y);
      if (!jump) drawSpray(c, s.run, now, clock, bits, tone);
      // Off the ground they clear the trees in front.
      if (jump) trees(y, Infinity);
      c.globalAlpha = here;
      drawRider(c, s.run, now, tone, jump);
      c.globalAlpha = 1;
      if (!jump) trees(y, Infinity);
    },
    {
      startAt: 0.15,
      intro: RISE,
      step(dt, t) {
        if (!scene || t < RISE + 0.4) return;
        const { run } = scene;
        const { moves } = face(scene);
        if (climb.slip) {
          climb.slip.p += dt;
          if (climb.slip.p >= SLIP) {
            climb.t = climb.slip.to * MOVE;
            climb.slip = null;
          }
        } else climb.t = (climb.t + dt) % (moves * MOVE + REST);
        puffs = puffs.filter((puff) => (puff.age += dt / 0.75) < 1);
        if (jump && (jump.p += dt / 0.95) >= 1) {
          const [x, y, size] = at(run, gone);
          puffs.push({ x, y, size, age: 0, big: 1.15 });
          gaps.push([jump.from, gone]);
          jump = null;
          if (queued) leave();
          queued = false;
        }
        if (gone < run.length - 1)
          gone += dt * at(run, gone)[2] * 6.4 * Math.min(1, 0.35 + gone / 60) * (1 - 0.2 * Math.abs(bend(run, gone)));
        else if ((resting += dt) > 2.6) {
          gone = resting = 0;
          gaps = [];
        }
      },
    }
  );

  return {
    ...picture,
    /** The snowboarder jumps, whatever they are doing. The run always goes on. */
    jump() {
      if (!scene) return;
      if (jump) queued = jump.p > 0.35;
      else if (gone < scene.run.length - 60) leave();
      else if (resting > 1) resting = 9; // already gone: the next run starts now
    },
    /** The climber slips, the rope catches them, and they climb on from there. */
    slip() {
      if (!scene || climb.slip) return;
      const { moves } = face(scene);
      const top = moves * MOVE;
      const done = Math.min(1, Math.max(0, (climb.t - top - 0.5) / 3.8));
      const now = climb.t < top ? hold(climb.t) : { up: moves * (1 - ease(done)), e: 0 };
      climb.slip = { p: 0, from: now.up, to: Math.max(0, Math.floor(now.up) - LOST), hands: now.e };
    },
    /** Which of the two a tap this far across belongs to. */
    edge: () => (scene ? (scene.cx - 0.3 * scene.unit) / scene.w : 0.5),
  };
}
