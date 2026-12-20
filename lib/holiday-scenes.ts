// The drawn holiday scenes (ADR-0007, wireframe proposals/wireframes/
// holiday-moments.html). Each is a flat SVG picture in a band under the
// header on the home page, plus one line that says something only that
// holiday has.
//
// Drawn on a 1600 × 200 canvas and cropped from the middle (`xMidYMid
// slice`), so the main piece sits near x = 800 and phones show the middle.
// Every colour is a design token, read through CSS variables. The markup is
// built from constants in this file only (no visitor input), which is why
// the band may inject it as HTML.
//
// Motion is opt-in by class, and globals.css only animates them under
// `prefers-reduced-motion: no-preference`:
//   .hs-tw  twinkle (lights, snow, stars)   .hs-fl  candle flame flicker
//   .hs-bu  firework burst                  .hs-sw  leaf sway
// `--d` on an element staggers its start.

import type { Holiday } from "@/lib/holidays";

const W = 1600;
const H = 200;
const SNOW = "var(--hs-snow)";

/** A small seeded random, so each scene draws the same every visit. */
function seeded(seed: number) {
  let v = seed;
  return () => (v = (v * 9301 + 49297) % 233280) / 233280;
}

const f = (n: number) => n.toFixed(1);
const delay = (s: number) => `style="--d:${s.toFixed(2)}s"`;
const sky = (token: string, pct: number) =>
  `<rect width="${W}" height="${H}" fill="color-mix(in srgb, var(${token}) ${pct}%, var(--bg))"/>`;

const BULBS = ["var(--danger)", "var(--attention)", "var(--action)", "var(--mark-magenta)", "var(--hs-snow)"];

/** A pine with a few strings of coloured lights and, on tall ones, a star. */
function tree(x: number, base: number, h: number, r: () => number) {
  const w = h * 0.55;
  let p = "";
  for (let i = 0; i < 3; i++) {
    const top = base - h + i * h * 0.22;
    const bot = base - h * 0.12 - (2 - i) * h * 0.2;
    const ww = w * (0.55 + i * 0.22);
    p += `<polygon points="${f(x)},${f(top)} ${f(x - ww / 2)},${f(bot)} ${f(x + ww / 2)},${f(bot)}" fill="var(--success)"/>`;
  }
  p += `<rect x="${f(x - h * 0.04)}" y="${f(base - h * 0.14)}" width="${f(h * 0.08)}" height="${f(h * 0.14)}" fill="var(--danger)" opacity=".7"/>`;
  // Lights in rows across the tree, inside its outline.
  const top = base - h;
  for (let row = 1; row <= 4; row++) {
    const y = top + (row / 5) * h * 0.86;
    const half = ((y - top) / (h * 0.9)) * w * 0.42;
    const n = 1 + row;
    for (let i = 0; i < n; i++) {
      const bx = x - half + ((i + 0.5) / n) * half * 2 + (r() - 0.5) * 3;
      p += `<circle class="hs-tw" ${delay(r() * 2)} cx="${f(bx)}" cy="${f(y)}" r="${f(Math.max(1.8, h * 0.028))}" fill="${BULBS[(row + i) % BULBS.length]}"/>`;
    }
  }
  if (h >= 100) {
    const s = h * 0.07;
    let star = "";
    for (let k = 0; k < 10; k++) {
      const a = (Math.PI / 5) * k - Math.PI / 2;
      const rad = k % 2 ? s * 0.45 : s;
      star += `${f(x + Math.cos(a) * rad)},${f(top - 2 + Math.sin(a) * rad)} `;
    }
    p += `<polygon class="hs-tw" ${delay(r())} points="${star}" fill="var(--attention)"/>`;
  }
  return p;
}

function flame(x: number, y: number, d: number) {
  return (
    `<circle cx="${x}" cy="${y - 1}" r="14" fill="var(--attention)" opacity=".2"/>` +
    `<g class="hs-fl" ${delay(d)}><ellipse cx="${x}" cy="${y}" rx="3.2" ry="6" fill="var(--attention)"/>` +
    `<ellipse cx="${x}" cy="${y + 1.5}" rx="1.4" ry="2.8" fill="${SNOW}"/></g>`
  );
}

/** A string of bulbs draped across the top. */
function lights(colors: string[]) {
  const seg = 320;
  const y0 = -6;
  const sag = 26;
  let d = "";
  let bulbs = "";
  let n = 0;
  for (let x0 = 0; x0 < W; x0 += seg) {
    const x1 = x0 + seg;
    const cx = x0 + seg / 2;
    const cy = y0 + sag * 2;
    d += `M${x0},${y0} Q${cx},${cy} ${x1},${y0} `;
    for (let t = 0.06; t < 1; t += 46 / seg) {
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y0;
      const c = colors[n % colors.length];
      bulbs +=
        `<rect x="${f(x - 2.5)}" y="${f(y + 1)}" width="5" height="4" fill="var(--ink-soft)"/>` +
        `<g class="hs-tw" ${delay((n * 0.37) % 2.4)}><circle cx="${f(x)}" cy="${f(y + 9)}" r="9" fill="${c}" opacity=".22"/>` +
        `<ellipse cx="${f(x)}" cy="${f(y + 9)}" rx="4.5" ry="6.5" fill="${c}"/></g>`;
      n++;
    }
  }
  return `<path d="${d}" fill="none" stroke="var(--ink-soft)" stroke-width="1.5"/>${bulbs}`;
}

function winter() {
  const r = seeded(5);
  let s = sky("--action", 14);
  for (let i = 0; i < 90; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 150)}" r="${f(1 + r() * 2)}" fill="${SNOW}" opacity=".9"/>`;
  }
  s += `<path d="M0,170 Q260,140 520,162 T1060,158 T1600,150 V200 H0Z" fill="${SNOW}"/>`;
  const trees: [number, number, number][] = [
    [60, 172, 80], [250, 175, 90], [310, 172, 60], [490, 168, 110],
    [680, 170, 70], [920, 172, 130], [995, 170, 80], [1170, 168, 100],
    [1330, 165, 75], [1385, 168, 110], [1540, 170, 90],
  ];
  for (const [x, b, h] of trees) s += tree(x, b, h, r);
  s +=
    `<rect x="872" y="150" width="26" height="22" fill="var(--danger)"/><rect x="883" y="150" width="4" height="22" fill="var(--attention)"/>` +
    `<rect x="944" y="144" width="32" height="28" fill="var(--action)"/><rect x="958" y="144" width="4" height="28" fill="${SNOW}"/>`;
  s += `<path d="M0,186 Q400,176 800,184 T1600,182 V200 H0Z" fill="${SNOW}"/>`;
  return (
    s +
    lights([
      "var(--danger)",
      "var(--attention)",
      "var(--success)",
      "var(--action)",
      "var(--mark-magenta)",
    ])
  );
}

function hanukkah(night: number) {
  let s = sky("--action", 18);
  let z = "M0,200 ";
  for (let x = 0; x <= W; x += 32) z += `L${x},${x % 64 ? 184 : 196} `;
  s += `<path d="${z} L${W},200Z" fill="var(--action)" opacity=".35"/>`;
  const cx = 800;
  const base = 182;
  const metal = "var(--attention)";
  s += `<rect x="${cx - 46}" y="${base}" width="92" height="8" rx="3" fill="${metal}"/><rect x="${cx - 5}" y="${base - 70}" width="10" height="72" fill="${metal}"/>`;
  for (let i = 1; i <= 4; i++) {
    const dx = i * 26;
    s += `<path d="M${cx - dx},${base - 92} Q${cx - dx},${base - 52} ${cx},${base - 52} Q${cx + dx},${base - 52} ${cx + dx},${base - 92}" fill="none" stroke="${metal}" stroke-width="6"/>`;
  }
  // Candles go in from the right and the newest is lit first, so night N
  // lights the N rightmost branches, plus the helper (shamash) in the middle.
  for (let i = -4; i <= 4; i++) {
    const x = cx + i * 26;
    const top = i === 0 ? base - 132 : base - 116;
    const lit = i === 0 || i > 4 - night;
    if (i === 0) s += `<rect x="${cx - 9}" y="${base - 100}" width="18" height="6" fill="${metal}"/>`;
    s += `<rect x="${x - 4}" y="${top}" width="8" height="22" rx="1" fill="${SNOW}" stroke="var(--action)" stroke-width="1.5"/>`;
    if (lit) s += flame(x, top - 7, (i + 4) * 0.23);
  }
  const dreidel = (x: number, y: number, rot: number) =>
    `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-12" y="-14" width="24" height="24" rx="3" fill="var(--action)"/><path d="M-12,10 L0,24 L12,10Z" fill="var(--action)"/><rect x="-2" y="-24" width="4" height="10" fill="var(--action)"/><text x="0" y="5" font-size="14" text-anchor="middle" fill="${SNOW}" font-family="serif">ש</text></g>`;
  s += dreidel(580, 160, -12) + dreidel(1040, 164, 10) + dreidel(250, 166, 6) + dreidel(1360, 162, -8);
  for (const [x, y] of [[630, 186], [655, 190], [980, 188], [950, 192], [460, 190], [1180, 189]]) {
    s += `<circle cx="${x}" cy="${y}" r="8" fill="var(--attention)"/><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${SNOW}" stroke-width="1" opacity=".6"/>`;
  }
  return s;
}

/**
 * Kinara: three red on the left, black in the centre, three green on the
 * right. The black is lit first, then the rest alternate from the left,
 * red then green, working inward (Wikipedia, "Kinara").
 */
export const KINARA_ORDER = [3, 0, 6, 1, 5, 2, 4];

function kwanzaa(day: number) {
  let s = sky("--attention", 14);
  const kc = ["var(--danger)", "var(--attention)", "var(--success)", "var(--hs-black)"];
  for (let x = 0, i = 0; x < W; x += 20, i++) {
    s += `<rect x="${x}" y="186" width="20" height="14" fill="${kc[i % 4]}"/><rect x="${x + 6}" y="190" width="8" height="6" fill="${kc[(i + 2) % 4]}"/>`;
  }
  const cx = 800;
  const base = 168;
  s += `<rect x="${cx - 120}" y="${base}" width="240" height="16" rx="4" fill="var(--hs-wood)"/>`;
  const cols = ["var(--danger)", "var(--danger)", "var(--danger)", "var(--hs-black)", "var(--success)", "var(--success)", "var(--success)"];
  const lit = new Set(KINARA_ORDER.slice(0, day));
  cols.forEach((c, i) => {
    const x = cx - 102 + i * 34;
    const top = base - (i === 3 ? 66 : 56);
    s += `<rect x="${x - 6}" y="${top}" width="12" height="${base - top}" rx="1" fill="${c}" stroke="var(--line-strong)" stroke-width="${i === 3 ? 1 : 0}"/>`;
    if (lit.has(i)) s += flame(x, top - 7, i * 0.29);
  });
  const corn = (x: number, rot: number) => {
    let ear = `<g transform="translate(${x},176) rotate(${rot})"><path d="M0,0 Q-22,-20 -8,-58 Q-4,-26 0,0Z" fill="var(--success)"/><path d="M0,0 Q22,-20 8,-58 Q4,-26 0,0Z" fill="var(--success)"/><ellipse cx="0" cy="-34" rx="9" ry="28" fill="var(--attention)"/>`;
    for (let i = 0; i < 6; i++) {
      ear += `<line x1="-8" x2="8" y1="${-56 + i * 8}" y2="${-56 + i * 8}" stroke="color-mix(in srgb, var(--attention) 60%, var(--ink))" stroke-width="1" opacity=".5"/>`;
    }
    return ear + "</g>";
  };
  s += corn(490, -18) + corn(532, 8) + corn(570, -4);
  s += `<path d="M1060,150 h44 l-6,22 h-32z" fill="var(--attention)"/><rect x="1074" y="172" width="16" height="12" fill="var(--attention)"/>`;
  return s;
}

function newYear() {
  const r = seeded(11);
  let s = sky("--mark-violet", 22);
  for (let i = 0; i < 50; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 110)}" r="1" fill="${SNOW}" opacity=".7"/>`;
  }
  const burst = (x: number, y: number, rad: number, c: string, d: number) => {
    let b = `<g class="hs-bu" ${delay(d)}>`;
    for (let a = 0; a < 360; a += 20) {
      const t = (a * Math.PI) / 180;
      const x1 = x + Math.cos(t) * rad * 0.35;
      const y1 = y + Math.sin(t) * rad * 0.35;
      const x2 = x + Math.cos(t) * rad;
      const y2 = y + Math.sin(t) * rad;
      b += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${f(x2)}" cy="${f(y2)}" r="2.5" fill="${c}"/>`;
    }
    return b + "</g>";
  };
  s +=
    burst(720, 60, 46, "var(--attention)", 0) +
    burst(880, 44, 34, "var(--mark-magenta)", 1.1) +
    burst(480, 70, 30, "var(--mark-teal)", 2.2) +
    burst(1120, 66, 40, "var(--mark-violet)", 0.6) +
    burst(1310, 40, 26, "var(--attention)", 1.7) +
    burst(290, 42, 26, "var(--mark-magenta)", 2.8) +
    burst(1500, 70, 30, "var(--mark-teal)", 0.3) +
    burst(100, 64, 30, "var(--attention)", 1.4);
  let x = 0;
  while (x < W) {
    const w = 36 + r() * 50;
    const h = 40 + r() * 70;
    s += `<rect x="${f(x)}" y="${f(H - h)}" width="${f(w)}" height="${f(h)}" fill="var(--hs-city)"/>`;
    for (let wy = H - h + 8; wy < 192; wy += 12) {
      for (let wx = x + 6; wx < x + w - 8; wx += 10) {
        if (r() > 0.6) s += `<rect x="${f(wx)}" y="${f(wy)}" width="4" height="5" fill="var(--attention)" opacity=".85"/>`;
      }
    }
    x += w + 2;
  }
  return s;
}

function thanksgiving() {
  const r = seeded(9);
  let s = sky("--attention", 18);
  const lc = [
    "var(--danger)",
    "var(--attention)",
    "color-mix(in srgb, var(--danger) 60%, var(--attention))",
    "var(--success)",
  ];
  for (let i = 0; i < 50; i++) {
    const x = r() * W;
    const y = r() * 150;
    const sc = 0.7 + r() * 0.8;
    const rot = r() * 360;
    s += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${sc.toFixed(2)})"><path class="hs-sw" ${delay(r() * 4)} d="M0,-14 L3,-6 L9,-9 L7,-2 L13,0 L6,3 L8,9 L1,6 L0,14 L-1,6 L-8,9 L-6,3 L-13,0 L-7,-2 L-9,-9 L-3,-6Z" fill="${lc[i % 4]}"/></g>`;
  }
  s += `<path d="M0,182 Q400,170 800,180 T1600,176 V200 H0Z" fill="color-mix(in srgb, var(--attention) 35%, var(--bg))"/>`;
  const gourd = "color-mix(in srgb, var(--attention) 70%, var(--danger))";
  const pumpkin = (x: number, sz: number) =>
    `<ellipse cx="${f(x - sz * 0.45)}" cy="${f(190 - sz * 0.5)}" rx="${f(sz * 0.5)}" ry="${f(sz * 0.5)}" fill="${gourd}"/>` +
    `<ellipse cx="${f(x + sz * 0.45)}" cy="${f(190 - sz * 0.5)}" rx="${f(sz * 0.5)}" ry="${f(sz * 0.5)}" fill="${gourd}"/>` +
    `<ellipse cx="${x}" cy="${f(190 - sz * 0.52)}" rx="${f(sz * 0.62)}" ry="${f(sz * 0.55)}" fill="var(--attention)"/>` +
    `<rect x="${x - 2.5}" y="${f(190 - sz * 1.15)}" width="5" height="${f(sz * 0.2)}" fill="var(--success)"/>`;
  s += pumpkin(720, 40) + pumpkin(780, 26) + pumpkin(860, 34) + pumpkin(400, 24) + pumpkin(1200, 30) + pumpkin(120, 28) + pumpkin(1480, 26);
  for (let i = -3; i <= 3; i++) {
    s += `<path d="M${1040 + i * 4},190 Q${1040 + i * 9},150 ${1040 + i * 14},118" stroke="var(--attention)" stroke-width="2.5" fill="none"/><ellipse cx="${1040 + i * 14}" cy="112" rx="4" ry="9" fill="var(--attention)"/>`;
  }
  return s;
}

/** Holidays that have a drawn scene. The rest get the line on its own. */
export const SCENE_IDS = ["winter", "hanukkah", "kwanzaa", "new-year", "thanksgiving"];

/** The scene's SVG markup, or null for a holiday without one. */
export function sceneMarkup(id: string, step: number): string | null {
  let body: string;
  switch (id) {
    case "winter": body = winter(); break;
    case "hanukkah": body = hanukkah(step); break;
    case "kwanzaa": body = kwanzaa(step); break;
    case "new-year": body = newYear(); break;
    case "thanksgiving": body = thanksgiving(); break;
    default: return null;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`;
}

const PRINCIPLES = [
  ["Umoja", "unity"],
  ["Kujichagulia", "self-determination"],
  ["Ujima", "collective work and responsibility"],
  ["Ujamaa", "cooperative economics"],
  ["Nia", "purpose"],
  ["Kuumba", "creativity"],
  ["Imani", "faith"],
];

const atMidnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a: Date, b: Date) =>
  Math.round((atMidnight(b).getTime() - atMidnight(a).getTime()) / 86_400_000);

/**
 * How far into the holiday it is, as the scene counts it: Hanukkah's night
 * (1-8), Kwanzaa's day (1-7). `day` is the 0-based day of the theme's window.
 */
export function sceneStep(id: string, day: number): number {
  // Hanukkah's window opens the day before 25 Kislev, whose evening is the
  // first night.
  if (id === "hanukkah") return Math.min(8, Math.max(1, day + 1));
  if (id === "kwanzaa") return Math.min(7, Math.max(1, day + 1));
  return 0;
}

/** Midnight tonight minus now, as h:mm:ss. */
export function untilMidnight(now: Date): string {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  const mm = String(Math.floor(s / 60) % 60).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${Math.floor(s / 3600)}:${mm}:${ss}`;
}

/**
 * The one line under the picture: something only this holiday has today.
 * `clock` is filled in live on New Year's Eve; elsewhere it is unused.
 */
export function sceneLine(holiday: Holiday, now: Date, day: number): string {
  const greeting = holiday.greeting ?? `Happy ${holiday.label}!`;
  switch (holiday.id) {
    case "winter": {
      const left = daysBetween(now, new Date(now.getFullYear(), 11, 25));
      if (left > 1) return `${left} days to Christmas. Happy holidays!`;
      if (left === 1) return "Christmas Eve. Happy holidays!";
      return "Merry Christmas, and happy holidays!";
    }
    case "hanukkah": {
      const n = sceneStep("hanukkah", day);
      return day <= 7 ? `Happy Hanukkah! Night ${n} of 8.` : "Happy Hanukkah!";
    }
    case "kwanzaa": {
      const n = sceneStep("kwanzaa", day);
      const [name, meaning] = PRINCIPLES[n - 1];
      return `Happy Kwanzaa! Day ${n}: ${name}, ${meaning}.`;
    }
    case "new-year": {
      const next = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
      if (now.getMonth() === 11 && now.getDate() === 31) return `${untilMidnight(now)} till ${next} where you are.`;
      if (now.getMonth() === 11) {
        const left = daysBetween(now, new Date(next, 0, 1));
        return `${left} days to ${next}.`;
      }
      return `Happy New Year! Welcome to ${next}.`;
    }
    default:
      return `${greeting} ${holiday.note}`;
  }
}
