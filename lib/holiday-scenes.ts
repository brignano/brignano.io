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
//   .hs-tw  twinkle (snow, night stars)     .hs-gl  slow glow (string lights)
//   .hs-fl  candle flame flicker
//   .hs-bu  firework burst                  .hs-sw  leaf sway
//   .hs-hg  hanging sway (lanterns; `--o: 100%` pivots from the bottom, for balloons)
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

/** A pine with rows of coloured lights and, on tall ones, a star. Both hold still. */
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
      p += `<circle cx="${f(bx)}" cy="${f(y)}" r="${f(Math.max(1.8, h * 0.028))}" fill="${BULBS[(row + i) % BULBS.length]}"/>`;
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
    p += `<polygon points="${star}" fill="var(--attention)"/>`;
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
        `<g class="hs-gl" ${delay((n * 0.53) % 4)}><circle cx="${f(x)}" cy="${f(y + 9)}" r="9" fill="${c}" opacity=".22"/>` +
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

/** A firework: rays out from a point, blooming and fading on a loop. */
function burst(x: number, y: number, rad: number, c: string, d: number) {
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
}

function newYear() {
  const r = seeded(11);
  let s = sky("--mark-violet", 22);
  for (let i = 0; i < 50; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 110)}" r="1" fill="${SNOW}" opacity=".7"/>`;
  }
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

/** A heart centred on (x, y), `s` wide. */
const heart = (x: number, y: number, sz: number, fill: string, extra = "") =>
  `<path ${extra} transform="translate(${f(x)},${f(y)}) scale(${f(sz / 2)})" d="M0,0.8 C-0.6,0.35 -1,0 -1,-0.4 C-1,-0.8 -0.6,-1 -0.3,-1 C-0.12,-1 0,-0.88 0,-0.7 C0,-0.88 0.12,-1 0.3,-1 C0.6,-1 1,-0.8 1,-0.4 C1,0 0.6,0.35 0,0.8Z" fill="${fill}"/>`;

/** A paper lantern hanging from the top edge on a cord, swaying a little. */
function lantern(x: number, drop: number, sz: number, d: number) {
  const gold = "var(--attention)";
  const cy = drop + sz * 0.62;
  let l = `<g class="hs-hg" ${delay(d)}><line x1="${x}" y1="0" x2="${x}" y2="${f(drop)}" stroke="${gold}" stroke-width="1.5"/>`;
  l += `<rect x="${f(x - sz * 0.22)}" y="${f(drop)}" width="${f(sz * 0.44)}" height="${f(sz * 0.12)}" rx="1" fill="${gold}"/>`;
  l += `<ellipse cx="${x}" cy="${f(cy)}" rx="${f(sz * 0.62)}" ry="${f(sz * 0.52)}" fill="var(--danger)"/>`;
  for (const k of [-0.32, 0, 0.32]) {
    l += `<ellipse cx="${x}" cy="${f(cy)}" rx="${f(Math.abs(k) * sz * 1.3 || 0.8)}" ry="${f(sz * 0.52)}" fill="none" stroke="${gold}" stroke-width="1" opacity=".55"/>`;
  }
  const bot = cy + sz * 0.5;
  l += `<rect x="${f(x - sz * 0.22)}" y="${f(bot - 1)}" width="${f(sz * 0.44)}" height="${f(sz * 0.12)}" rx="1" fill="${gold}"/>`;
  for (let t = -2; t <= 2; t++) {
    l += `<line x1="${f(x + t * 1.6)}" y1="${f(bot + sz * 0.1)}" x2="${f(x + t * 2.4)}" y2="${f(bot + sz * 0.5)}" stroke="var(--danger)" stroke-width="1.4"/>`;
  }
  return l + "</g>";
}

function lunarNewYear() {
  let s = sky("--danger", 12);
  const r = seeded(3);
  // Plum blossom branches reaching in from the bottom corners.
  const branch = (x0: number, dir: number) => {
    let b = `<path d="M${x0},200 Q${x0 + dir * 90},150 ${x0 + dir * 220},120 M${x0 + dir * 110},158 Q${x0 + dir * 150},120 ${x0 + dir * 170},92 M${x0 + dir * 180},128 Q${x0 + dir * 230},140 ${x0 + dir * 280},132" stroke="var(--hs-wood)" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 16; i++) {
      const bx = x0 + dir * (60 + r() * 220);
      const by = 95 + r() * 75;
      const pink = "color-mix(in srgb, var(--mark-magenta) 55%, var(--hs-snow))";
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        b += `<circle cx="${f(bx + Math.cos(a) * 4)}" cy="${f(by + Math.sin(a) * 4)}" r="3.6" fill="${pink}"/>`;
      }
      b += `<circle cx="${f(bx)}" cy="${f(by)}" r="1.8" fill="var(--attention)"/>`;
    }
    return b;
  };
  s += branch(0, 1) + branch(W, -1);
  const lanterns: [number, number, number][] = [
    [380, 18, 34], [520, 34, 44], [660, 14, 36], [800, 30, 58], [940, 14, 36], [1080, 34, 44], [1220, 18, 34],
    [250, 10, 28], [1350, 10, 28],
  ];
  lanterns.forEach(([x, drop, sz], i) => (s += lantern(x, drop, sz, i * 0.45)));
  // Red envelopes and gold coins at the foot.
  const envelope = (x: number, rot: number) =>
    `<g transform="translate(${x},176) rotate(${rot})"><rect x="-13" y="-18" width="26" height="36" rx="2" fill="var(--danger)"/><path d="M-13,-18 L0,-6 L13,-18" fill="none" stroke="var(--attention)" stroke-width="1.5"/><rect x="-5" y="2" width="10" height="10" fill="none" stroke="var(--attention)" stroke-width="1.5" transform="rotate(45 0 7)"/></g>`;
  s += envelope(700, -10) + envelope(736, 6) + envelope(880, 12);
  for (const [x, y] of [[770, 190], [792, 192], [850, 190], [910, 191], [660, 191]]) {
    s += `<circle cx="${x}" cy="${y}" r="7" fill="var(--attention)"/><rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="color-mix(in srgb, var(--danger) 12%, var(--bg))"/>`;
  }
  return s;
}

function valentines() {
  const r = seeded(14);
  let s = sky("--mark-magenta", 12);
  const pinks = ["var(--mark-magenta)", "var(--danger)", "color-mix(in srgb, var(--mark-magenta) 50%, var(--hs-snow))"];
  for (let i = 0; i < 40; i++) {
    const x = r() * W;
    if (x > 680 && x < 920) continue;
    s += heart(x, 20 + r() * 160, 10 + r() * 16, pinks[i % 3], `class="hs-gl" ${delay(r() * 4)} opacity=".8"`);
  }
  // A bunch of heart balloons tied together in the middle.
  const balloons: [number, number, number, string][] = [
    [760, 64, 46, "var(--danger)"], [830, 50, 52, "var(--mark-magenta)"], [800, 96, 40, pinks[2]],
    [870, 92, 38, "var(--danger)"], [728, 104, 34, "var(--mark-magenta)"],
  ];
  balloons.forEach(([x, y, sz, c], i) => {
    s += `<g class="hs-hg" style="--d:${(i * 0.6).toFixed(2)}s;--o:100%"><path d="M${x},${f(y + sz * 0.4)} Q${f((x + 800) / 2 + 6)},${f((y + 180) / 2)} 800,186" stroke="var(--ink-soft)" stroke-width="1" fill="none"/>${heart(x, y, sz, c)}</g>`;
  });
  s += `<path d="M792,186 l8,-4 l8,4 l-8,4z" fill="var(--danger)"/>`;
  return s;
}

/** A crescent opening to the right, centred on (x, y). */
const crescent = (x: number, y: number, rad: number, fill: string) =>
  `<path d="M${f(x + rad * 0.35)},${f(y - rad * 0.94)} A${rad},${rad} 0 1,0 ${f(x + rad * 0.35)},${f(y + rad * 0.94)} A${f(rad * 0.82)},${f(rad * 0.82)} 0 1,1 ${f(x + rad * 0.35)},${f(y - rad * 0.94)}Z" fill="${fill}"/>`;

const star5 = (x: number, y: number, rad: number, fill: string) => {
  let p = "";
  for (let k = 0; k < 10; k++) {
    const a = (Math.PI / 5) * k - Math.PI / 2;
    const rr = k % 2 ? rad * 0.45 : rad;
    p += `${f(x + Math.cos(a) * rr)},${f(y + Math.sin(a) * rr)} `;
  }
  return `<polygon points="${p}" fill="${fill}"/>`;
};

/** A hanging metal lantern (fanous) with a lit window. */
function fanous(x: number, drop: number, sz: number, d: number) {
  const gold = "var(--attention)";
  let l = `<g class="hs-hg" ${delay(d)}><line x1="${x}" y1="0" x2="${x}" y2="${f(drop)}" stroke="${gold}" stroke-width="1.5"/>`;
  const top = drop;
  l += `<circle cx="${x}" cy="${f(top + 3)}" r="3" fill="none" stroke="${gold}" stroke-width="1.5"/>`;
  l += `<path d="M${f(x - sz * 0.2)},${f(top + sz * 0.3)} L${x},${f(top + 6)} L${f(x + sz * 0.2)},${f(top + sz * 0.3)}Z" fill="${gold}"/>`;
  l += `<rect x="${f(x - sz * 0.26)}" y="${f(top + sz * 0.3)}" width="${f(sz * 0.52)}" height="${f(sz * 0.62)}" rx="2" fill="${gold}"/>`;
  l += `<rect x="${f(x - sz * 0.16)}" y="${f(top + sz * 0.38)}" width="${f(sz * 0.32)}" height="${f(sz * 0.46)}" rx="${f(sz * 0.16)}" fill="color-mix(in srgb, var(--attention) 40%, var(--hs-snow))"/>`;
  l += `<path d="M${f(x - sz * 0.26)},${f(top + sz * 0.92)} L${x},${f(top + sz * 1.12)} L${f(x + sz * 0.26)},${f(top + sz * 0.92)}Z" fill="${gold}"/>`;
  return l + "</g>";
}

function eidAlFitr() {
  const r = seeded(21);
  let s = sky("--action", 20);
  for (let i = 0; i < 70; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 120)}" r="${f(0.8 + r() * 1.4)}" fill="${SNOW}" opacity=".85"/>`;
  }
  s += crescent(860, 58, 38, "var(--attention)") + star5(894, 44, 9, "var(--attention)");
  const fan: [number, number, number][] = [[300, 22, 44], [460, 12, 36], [640, 26, 40], [1100, 22, 40], [1280, 12, 36], [1440, 26, 44]];
  fan.forEach(([x, drop, sz], i) => (s += fanous(x, drop, sz, i * 0.5)));
  // Domes and minarets along the bottom, as a calm skyline.
  const city = "color-mix(in srgb, var(--action) 45%, var(--bg))";
  let x = 0;
  let k = 0;
  while (x < W) {
    const w = 70 + r() * 60;
    const h = 16 + r() * 18;
    s += `<rect x="${f(x)}" y="${f(H - h)}" width="${f(w)}" height="${f(h)}" fill="${city}"/>`;
    if (k % 2 === 0) s += `<path d="M${f(x + w * 0.2)},${f(H - h)} Q${f(x + w * 0.2)},${f(H - h - w * 0.3)} ${f(x + w / 2)},${f(H - h - w * 0.36)} Q${f(x + w * 0.8)},${f(H - h - w * 0.3)} ${f(x + w * 0.8)},${f(H - h)}Z" fill="${city}"/>`;
    if (k % 3 === 1) s += `<rect x="${f(x + w - 10)}" y="${f(H - h - 46)}" width="10" height="46" fill="${city}"/><path d="M${f(x + w - 12)},${f(H - h - 46)} L${f(x + w - 5)},${f(H - h - 58)} L${f(x + w + 2)},${f(H - h - 46)}Z" fill="${city}"/>`;
    for (let wx = x + 10; wx < x + w - 10; wx += 16) {
      if (r() > 0.5) s += `<rect x="${f(wx)}" y="${f(H - h + 10)}" width="5" height="8" rx="2.5" fill="var(--attention)" opacity=".85"/>`;
    }
    x += w + 3;
    k++;
  }
  return s;
}

const PI_DIGITS =
  "3.14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651328230664709384460955058223172535940812848111745028410270193852110555964462294895493038196";

function piDay() {
  let s = sky("--action", 10);
  for (let row = 0; row < 4; row++) {
    const off = (row * 23) % 80;
    s += `<text x="${-off}" y="${24 + row * 26}" font-family="var(--font-mono, monospace)" font-size="18" letter-spacing="6" fill="var(--action)" opacity=".16">${PI_DIGITS.slice(row * 3)}${PI_DIGITS.slice(2)}</text>`;
  }
  s += `<path d="M0,186 H${W} V200 H0Z" fill="color-mix(in srgb, var(--action) 18%, var(--bg))"/>`;
  // A pie with a lattice top, steam rising.
  const cx = 800;
  const crust = "color-mix(in srgb, var(--attention) 70%, var(--hs-wood))";
  s += `<path d="M${cx - 110},150 L${cx - 94},186 H${cx + 94} L${cx + 110},150Z" fill="var(--action)"/>`;
  s += `<ellipse cx="${cx}" cy="150" rx="114" ry="20" fill="${crust}"/>`;
  s += `<ellipse cx="${cx}" cy="150" rx="100" ry="14" fill="var(--danger)"/>`;
  for (let i = -4; i <= 4; i++) {
    const xx = cx + i * 22;
    const half = Math.sqrt(Math.max(0, 1 - (i * 22 / 100) ** 2)) * 14;
    s += `<line x1="${xx}" y1="${f(150 - half)}" x2="${xx}" y2="${f(150 + half)}" stroke="${crust}" stroke-width="6" stroke-linecap="round"/>`;
  }
  for (const yy of [142, 150, 158]) {
    const half = Math.sqrt(Math.max(0, 1 - ((yy - 150) / 14) ** 2)) * 100;
    s += `<line x1="${f(cx - half)}" y1="${yy}" x2="${f(cx + half)}" y2="${yy}" stroke="${crust}" stroke-width="5" stroke-linecap="round"/>`;
  }
  s += `<ellipse cx="${cx}" cy="150" rx="114" ry="20" fill="none" stroke="color-mix(in srgb, var(--attention) 50%, var(--hs-wood))" stroke-width="5"/>`;
  for (const [x, d] of [[cx - 40, 0], [cx, 1.3], [cx + 40, 2.6]] as const) {
    s += `<path class="hs-gl" ${delay(d)} d="M${x},128 q-10,-14 0,-28 q10,-14 0,-28" stroke="var(--ink-soft)" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".5"/>`;
  }
  s += `<text x="${cx - 220}" y="176" font-family="Georgia, serif" font-size="110" fill="var(--action)" text-anchor="middle">π</text>`;
  return s;
}

/** A three-leaf shamrock (no fourth leaf: that's the lucky clover). */
function shamrock(x: number, y: number, sz: number, fill: string, cls = "") {
  let g = `<g transform="translate(${f(x)},${f(y)}) scale(${f(sz / 20)})"><g ${cls}>`;
  for (const rot of [0, 120, 240]) g += `<g transform="rotate(${rot})">${heart(0, -7, 14, fill)}</g>`;
  g += `<path d="M0,2 Q3,12 8,18" stroke="${fill}" stroke-width="2.4" fill="none"/>`;
  return g + "</g></g>";
}

function stPatricks() {
  const r = seeded(17);
  let s = sky("--success", 10);
  const bands = ["var(--danger)", "var(--attention)", "var(--success)", "var(--action)", "var(--mark-violet)"];
  bands.forEach((c, i) => {
    const rad = 240 - i * 14;
    s += `<path d="M${900 - rad},190 A${rad},${rad * 0.72} 0 0,1 ${900 + rad},190" stroke="${c}" stroke-width="14" fill="none" opacity=".55"/>`;
  });
  s += `<path d="M0,150 Q300,110 620,150 T1240,140 T1600,130 V200 H0Z" fill="color-mix(in srgb, var(--success) 45%, var(--bg))"/>`;
  s += `<path d="M0,176 Q400,150 820,172 T1600,166 V200 H0Z" fill="var(--success)"/>`;
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    s += shamrock(x, 182 + r() * 12, 12 + r() * 6, "color-mix(in srgb, var(--success) 60%, var(--ink))");
  }
  for (let i = 0; i < 18; i++) {
    s += shamrock(r() * W, 14 + r() * 100, 14 + r() * 12, "var(--success)", `class="hs-sw" ${delay(r() * 3)}`);
  }
  for (const [x, y] of [[660, 150], [700, 160], [1120, 150]]) s += shamrock(x, y, 26, "color-mix(in srgb, var(--success) 60%, var(--ink))");
  return s;
}

function holi() {
  const r = seeded(8);
  let s = sky("--attention", 10);
  const cols = ["var(--mark-magenta)", "var(--attention)", "var(--mark-teal)", "var(--mark-violet)", "var(--action)", "var(--success)", "var(--danger)"];
  // Soft clouds of coloured powder blooming and fading.
  const cloud = (x: number, y: number, rad: number, c: string, d: number) => {
    let g = `<g class="hs-bu" ${delay(d)}>`;
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2;
      const dist = r() * rad;
      g += `<circle cx="${f(x + Math.cos(a) * dist)}" cy="${f(y + Math.sin(a) * dist * 0.7)}" r="${f(rad * (0.2 + r() * 0.3))}" fill="${c}" opacity=".28"/>`;
    }
    return g + "</g>";
  };
  const spots: [number, number, number][] = [
    [120, 70, 50], [330, 50, 44], [520, 80, 56], [700, 46, 46], [920, 50, 50], [1110, 78, 58], [1300, 46, 44], [1490, 72, 52],
  ];
  spots.forEach(([x, y, rad], i) => (s += cloud(x, y, rad, cols[i % cols.length], (i * 0.45) % 3.6)));
  for (let i = 0; i < 80; i++) {
    s += `<circle cx="${f(r() * W)}" cy="${f(r() * 180)}" r="${f(1 + r() * 2)}" fill="${cols[i % cols.length]}" opacity=".7"/>`;
  }
  // A brass plate with heaps of colour.
  const cx = 800;
  s += `<ellipse cx="${cx}" cy="184" rx="150" ry="16" fill="color-mix(in srgb, var(--attention) 60%, var(--hs-wood))"/>`;
  s += `<ellipse cx="${cx}" cy="181" rx="136" ry="11" fill="color-mix(in srgb, var(--attention) 75%, var(--hs-snow))"/>`;
  [-96, -48, 0, 48, 96].forEach((dx, i) => {
    s += `<path d="M${cx + dx - 26},182 Q${cx + dx},${i === 2 ? 134 : 146} ${cx + dx + 26},182Z" fill="${cols[i]}"/>`;
  });
  return s;
}

/** A tulip on a stem, swaying from its base. */
function tulip(x: number, base: number, h: number, c: string, d: number) {
  const top = base - h;
  return (
    `<g class="hs-hg" style="--d:${d.toFixed(2)}s;--o:100%">` +
    `<path d="M${x},${base} Q${x + 3},${f(top + h * 0.5)} ${x},${f(top + 10)}" stroke="var(--success)" stroke-width="3" fill="none"/>` +
    `<path d="M${x},${f(base - h * 0.25)} q-16,-10 -14,-30 q8,14 14,22z" fill="var(--success)"/>` +
    `<path d="M${x - 9},${f(top + 12)} L${x - 9},${f(top - 2)} L${x - 4},${f(top + 4)} L${x},${f(top - 6)} L${x + 4},${f(top + 4)} L${x + 9},${f(top - 2)} L${x + 9},${f(top + 12)} Q${x},${f(top + 22)} ${x - 9},${f(top + 12)}Z" fill="${c}"/></g>`
  );
}

/** A decorated egg standing in the grass. */
function egg(x: number, base: number, sz: number, c: string, band: string, kind: number) {
  const cy = base - sz * 0.62;
  let e = `<g transform="translate(${x},${f(cy)})"><ellipse rx="${f(sz * 0.42)}" ry="${f(sz * 0.6)}" fill="${c}"/>`;
  const w = sz * 0.42;
  if (kind === 0) e += `<path d="M${f(-w)},-2 l${f(w / 3)},-6 l${f(w / 3)},6 l${f(w / 3)},-6 l${f(w / 3)},6 l${f(w / 3)},-6 l${f(w / 3)},6" stroke="${band}" stroke-width="2.5" fill="none"/>`;
  if (kind === 1) e += `<rect x="${f(-w)}" y="-5" width="${f(w * 2)}" height="5" fill="${band}"/><rect x="${f(-w * 0.9)}" y="${f(sz * 0.2)}" width="${f(w * 1.8)}" height="3" fill="${band}"/>`;
  if (kind === 2) for (const [dx, dy] of [[-0.4, -0.3], [0.3, -0.1], [-0.1, 0.25], [0.35, 0.35], [0, -0.55]]) e += `<circle cx="${f(dx * sz * 0.5)}" cy="${f(dy * sz * 0.5)}" r="${f(sz * 0.06)}" fill="${band}"/>`;
  return e + "</g>";
}

function easter() {
  const r = seeded(4);
  let s = sky("--mark-teal", 10);
  s += `<circle cx="1280" cy="40" r="22" fill="var(--attention)"/>`;
  s += `<path d="M0,168 Q400,150 800,166 T1600,160 V200 H0Z" fill="color-mix(in srgb, var(--success) 40%, var(--bg))"/>`;
  const petals = ["var(--mark-magenta)", "var(--attention)", "var(--mark-violet)", "var(--danger)", "color-mix(in srgb, var(--mark-magenta) 50%, var(--hs-snow))"];
  for (let i = 0; i < 26; i++) {
    const x = 20 + r() * (W - 40);
    if (x > 690 && x < 910) continue;
    s += tulip(Math.round(x), 186, 40 + r() * 40, petals[i % petals.length], r() * 3);
  }
  const shells = ["var(--mark-teal)", "var(--attention)", "var(--mark-magenta)", "var(--mark-violet)", "var(--action)"];
  const eggs: [number, number][] = [[720, 34], [760, 44], [805, 38], [848, 46], [890, 32], [470, 30], [1130, 30]];
  eggs.forEach(([x, sz], i) => (s += egg(x, 190, sz, shells[i % 5], SNOW, i % 3)));
  for (let x = 0; x < W; x += 6) {
    const h = 6 + ((x * 37) % 11);
    s += `<path d="M${x},200 l2,-${h} l2,${h}z" fill="var(--success)"/>`;
  }
  return s;
}

function earthDay() {
  const r = seeded(22);
  let s = sky("--mark-teal", 12);
  // Sun with slow-glowing rays.
  s += `<g class="hs-gl"><circle cx="300" cy="56" r="40" fill="var(--attention)" opacity=".25"/></g><circle cx="300" cy="56" r="24" fill="var(--attention)"/>`;
  for (let i = 0; i < 5; i++) {
    const y = 30 + r() * 60;
    const x = 500 + i * 230 + r() * 60;
    s += `<g opacity=".8"><ellipse cx="${f(x)}" cy="${f(y)}" rx="34" ry="11" fill="${SNOW}"/><ellipse cx="${f(x + 16)}" cy="${f(y - 8)}" rx="18" ry="11" fill="${SNOW}"/></g>`;
  }
  s += `<path d="M0,164 Q300,140 620,160 T1240,150 T1600,146 V200 H0Z" fill="color-mix(in srgb, var(--success) 45%, var(--bg))"/>`;
  s += `<path d="M0,184 Q400,166 820,180 T1600,174 V200 H0Z" fill="var(--success)"/>`;
  // The planet, held in the middle.
  const cx = 800;
  const cy = 112;
  s += `<circle cx="${cx}" cy="${cy}" r="62" fill="var(--action)"/>`;
  s += `<path d="M${cx - 40},${cy - 40} q22,-8 34,6 q10,14 -6,22 q-14,6 -8,22 q4,14 -12,14 q-14,-4 -16,-22 q-2,-16 -12,-20 q4,-14 20,-22z" fill="var(--success)"/>`;
  s += `<path d="M${cx + 14},${cy - 6} q18,-14 34,-2 q12,12 2,26 q-8,12 -4,26 q-14,8 -22,-6 q-6,-14 -14,-18 q-6,-14 4,-26z" fill="var(--success)"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="62" fill="none" stroke="color-mix(in srgb, var(--action) 60%, var(--hs-snow))" stroke-width="3"/>`;
  // Leafy trees and sprouts on the hills.
  const tree2 = (x: number, base: number, h: number) =>
    `<rect x="${x - 3}" y="${f(base - h * 0.45)}" width="6" height="${f(h * 0.45)}" fill="var(--hs-wood)"/>` +
    `<circle cx="${x}" cy="${f(base - h * 0.62)}" r="${f(h * 0.3)}" fill="color-mix(in srgb, var(--success) 75%, var(--ink))"/>` +
    `<circle cx="${f(x - h * 0.18)}" cy="${f(base - h * 0.5)}" r="${f(h * 0.2)}" fill="color-mix(in srgb, var(--success) 75%, var(--ink))"/>` +
    `<circle cx="${f(x + h * 0.18)}" cy="${f(base - h * 0.5)}" r="${f(h * 0.2)}" fill="color-mix(in srgb, var(--success) 75%, var(--ink))"/>`;
  for (const [x, b, h] of [[80, 172, 70], [180, 170, 50], [460, 166, 60], [1090, 162, 64], [1190, 160, 46], [1420, 158, 72], [1530, 160, 50]]) s += tree2(x, b, h);
  for (let i = 0; i < 20; i++) {
    const x = 40 + r() * (W - 80);
    s += `<g class="hs-sw" ${delay(r() * 3)}><path d="M${f(x)},192 v-10" stroke="var(--success)" stroke-width="2"/><ellipse cx="${f(x - 4)}" cy="182" rx="5" ry="2.5" fill="var(--success)"/><ellipse cx="${f(x + 4)}" cy="180" rx="5" ry="2.5" fill="var(--success)"/></g>`;
  }
  return s;
}

/** An eight-point star (two overlapping squares), a common motif in Islamic geometric art. */
const star8 = (x: number, y: number, rad: number, fill: string) =>
  `<rect x="${f(x - rad * 0.7)}" y="${f(y - rad * 0.7)}" width="${f(rad * 1.4)}" height="${f(rad * 1.4)}" fill="${fill}"/>` +
  `<rect x="${f(x - rad * 0.7)}" y="${f(y - rad * 0.7)}" width="${f(rad * 1.4)}" height="${f(rad * 1.4)}" fill="${fill}" transform="rotate(45 ${f(x)} ${f(y)})"/>`;

function eidAlAdha() {
  const r = seeded(31);
  let s = sky("--mark-violet", 18);
  for (let i = 0; i < 50; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 120)}" r="${f(0.8 + r() * 1.2)}" fill="${SNOW}" opacity=".8"/>`;
  }
  s += crescent(760, 56, 34, "var(--attention)") + star5(792, 44, 8, "var(--attention)");
  const fan: [number, number, number][] = [[240, 18, 40], [420, 28, 44], [580, 12, 34], [980, 12, 34], [1140, 28, 44], [1320, 18, 40]];
  fan.forEach(([x, drop, sz], i) => (s += fanous(x, drop, sz, i * 0.55)));
  // A band of eight-point stars along the bottom, like a tiled border.
  s += `<rect x="0" y="160" width="${W}" height="40" fill="color-mix(in srgb, var(--mark-violet) 40%, var(--bg))"/>`;
  for (let x = 20, i = 0; x < W; x += 40, i++) {
    s += star8(x, 180, 11, i % 2 ? "var(--attention)" : "color-mix(in srgb, var(--success) 70%, var(--bg))");
    s += `<circle cx="${x}" cy="180" r="3.5" fill="color-mix(in srgb, var(--mark-violet) 40%, var(--bg))"/>`;
  }
  s += `<rect x="0" y="158" width="${W}" height="3" fill="var(--attention)"/>`;
  return s;
}

const RAINBOW = [
  "var(--danger)",
  "color-mix(in srgb, var(--danger) 45%, var(--attention))",
  "color-mix(in srgb, var(--attention) 75%, var(--hs-snow))",
  "var(--success)",
  "var(--action)",
  "var(--mark-violet)",
];

function pride() {
  const r = seeded(6);
  let s = sky("--mark-violet", 8);
  // Six stripes flowing across the band like a flag in the wind.
  RAINBOW.forEach((c, i) => {
    const y = 38 + i * 22;
    const m = y + 11;
    s += `<path d="M-20,${m} C260,${m - 30} 520,${m + 30} 800,${m} S1340,${m - 30} 1620,${m}" stroke="${c}" stroke-width="23" fill="none"/>`;
  });
  for (let i = 0; i < 30; i++) {
    const x = r() * W;
    const y = r() < 0.5 ? 6 + r() * 22 : 176 + r() * 18;
    s += `<g class="hs-tw" ${delay(r() * 3)}>${star5(x, y, 3 + r() * 4, "var(--attention)")}</g>`;
  }
  return s;
}

function juneteenth() {
  const r = seeded(19);
  // The colours of the Juneteenth flag: blue sky, a red horizon arc, a white star with a burst around it.
  let s = sky("--action", 16);
  for (let i = 0; i < 40; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 120)}" r="${f(0.8 + r() * 1.4)}" fill="${SNOW}" opacity=".85"/>`;
  }
  s += `<path d="M0,170 Q800,110 1600,170 V200 H0Z" fill="var(--danger)"/>`;
  const cx = 800;
  const cy = 92;
  let nova = "";
  for (let k = 0; k < 24; k++) {
    const a = (Math.PI / 12) * k;
    const rr = k % 2 ? 22 : 42;
    nova += `${f(cx + Math.cos(a) * rr)},${f(cy + Math.sin(a) * rr)} `;
  }
  s += `<g class="hs-gl"><polygon points="${nova}" fill="none" stroke="${SNOW}" stroke-width="3"/></g>`;
  s += star5(cx, cy, 24, SNOW);
  for (const [x, d] of [[420, 0.4], [1180, 1.9], [260, 2.8], [1340, 1.1]] as const) s += burst(x, 70, 28, "var(--attention)", d);
  return s;
}

function independenceDay() {
  const r = seeded(7);
  let s = sky("--action", 20);
  for (let i = 0; i < 40; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 120)}" r="1" fill="${SNOW}" opacity=".7"/>`;
  }
  s +=
    burst(700, 70, 44, "var(--danger)", 0) +
    burst(880, 56, 38, SNOW, 1.2) +
    burst(500, 64, 32, "var(--action)", 2.2) +
    burst(1100, 72, 40, "var(--danger)", 0.7) +
    burst(1300, 48, 28, SNOW, 1.8) +
    burst(300, 50, 30, "var(--danger)", 2.9) +
    burst(1480, 70, 30, "var(--action)", 0.3) +
    burst(110, 72, 30, SNOW, 1.5);
  // Bunting along the top: red, white and blue half-fans.
  for (let x = 0, i = 0; x < W; x += 80, i++) {
    const c = ["var(--danger)", SNOW, "var(--action)"][i % 3];
    s += `<path d="M${x},0 h80 a40,22 0 0,1 -80,0z" fill="${c}"/>`;
  }
  // A low treeline at dusk.
  let tl = "M0,200 ";
  for (let x = 0; x <= W; x += 40) tl += `L${x},${170 + ((x * 13) % 17)} Q${x + 20},${152 + ((x * 7) % 13)} ${x + 40},${170 + (((x + 40) * 13) % 17)} `;
  s += `<path d="${tl} L${W},200Z" fill="var(--hs-city)"/>`;
  return s;
}

/** A carved pumpkin with a softly glowing face. */
function jackOLantern(x: number, base: number, sz: number, d: number) {
  const cy = base - sz * 0.5;
  const glow = "color-mix(in srgb, var(--attention) 55%, var(--hs-snow))";
  return (
    `<ellipse cx="${f(x - sz * 0.3)}" cy="${f(cy)}" rx="${f(sz * 0.42)}" ry="${f(sz * 0.5)}" fill="color-mix(in srgb, var(--attention) 70%, var(--danger))"/>` +
    `<ellipse cx="${f(x + sz * 0.3)}" cy="${f(cy)}" rx="${f(sz * 0.42)}" ry="${f(sz * 0.5)}" fill="color-mix(in srgb, var(--attention) 70%, var(--danger))"/>` +
    `<ellipse cx="${x}" cy="${f(cy)}" rx="${f(sz * 0.5)}" ry="${f(sz * 0.52)}" fill="var(--attention)"/>` +
    `<rect x="${f(x - 3)}" y="${f(cy - sz * 0.66)}" width="6" height="${f(sz * 0.18)}" fill="var(--success)"/>` +
    `<g class="hs-gl" ${delay(d)}>` +
    `<path d="M${f(x - sz * 0.32)},${f(cy - sz * 0.08)} l${f(sz * 0.12)},${f(-sz * 0.18)} l${f(sz * 0.12)},${f(sz * 0.18)}z" fill="${glow}"/>` +
    `<path d="M${f(x + sz * 0.08)},${f(cy - sz * 0.08)} l${f(sz * 0.12)},${f(-sz * 0.18)} l${f(sz * 0.12)},${f(sz * 0.18)}z" fill="${glow}"/>` +
    `<path d="M${f(x - sz * 0.32)},${f(cy + sz * 0.1)} Q${x},${f(cy + sz * 0.42)} ${f(x + sz * 0.32)},${f(cy + sz * 0.1)} l${f(-sz * 0.1)},${f(sz * 0.08)} l${f(-sz * 0.08)},${f(-sz * 0.06)} l${f(-sz * 0.14)},${f(sz * 0.08)} l${f(-sz * 0.14)},${f(-sz * 0.08)} l${f(-sz * 0.08)},${f(sz * 0.06)}z" fill="${glow}"/></g>`
  );
}

function halloween() {
  const r = seeded(13);
  let s = sky("--mark-violet", 20);
  for (let i = 0; i < 40; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 110)}" r="1" fill="${SNOW}" opacity=".7"/>`;
  }
  s += `<circle cx="1040" cy="58" r="34" fill="color-mix(in srgb, var(--attention) 35%, var(--hs-snow))"/>`;
  const ink = "var(--hs-city)";
  // Bare, twisty trees at the edges.
  const bare = (x: number, dir: number) =>
    `<path d="M${x},200 C${x + dir * 6},150 ${x - dir * 8},120 ${x + dir * 4},80 M${x + dir * 2},120 Q${x + dir * 30},100 ${x + dir * 52},104 M${x - dir * 2},100 Q${x - dir * 26},84 ${x - dir * 40},62 M${x + dir * 3},88 Q${x + dir * 22},66 ${x + dir * 30},46" stroke="${ink}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += bare(160, 1) + bare(420, -1) + bare(1240, 1) + bare(1480, -1);
  s += `<path d="M0,184 Q400,170 800,182 T1600,178 V200 H0Z" fill="${ink}"/>`;
  // Bats, flapping in place.
  const bat = (x: number, y: number, sz: number, d: number) =>
    `<g transform="translate(${f(x)},${f(y)}) scale(${f(sz / 20)})"><path class="hs-sw" ${delay(d)} d="M0,0 q-6,-8 -14,-6 q-4,0 -6,4 q4,-1 6,2 q3,-3 6,0 q3,-3 6,2 q2,-2 2,-2 q0,0 2,2 q3,-5 6,-2 q3,-3 6,0 q2,-3 6,-2 q-2,-4 -6,-4 q-8,-2 -14,6z" fill="${ink}"/></g>`;
  s += bat(600, 40, 34, 0) + bat(700, 70, 26, 1.1) + bat(900, 36, 30, 2) + bat(1150, 96, 24, 0.6) + bat(300, 54, 24, 1.6);
  s += jackOLantern(740, 190, 44, 0) + jackOLantern(812, 190, 34, 1.4) + jackOLantern(870, 190, 26, 2.6) + jackOLantern(260, 188, 26, 0.8) + jackOLantern(1360, 188, 30, 2);
  return s;
}

/** A string of cut-paper flags (papel picado) hung across the top. */
function papelPicado(y: number, colors: string[]) {
  let p = `<path d="M0,${y} Q400,${y + 14} 800,${y} T1600,${y}" stroke="var(--ink-soft)" stroke-width="1.2" fill="none"/>`;
  let i = 0;
  for (let x = 10; x < W; x += 58, i++) {
    const c = colors[i % colors.length];
    const yy = y + 4 + Math.sin((x / W) * Math.PI * 2) * 4;
    p += `<g class="hs-hg" ${delay((i * 0.37) % 3.6)}><path d="M${x},${f(yy)} h44 v34 l-5.5,6 l-5.5,-6 l-5.5,6 l-5.5,-6 l-5.5,6 l-5.5,-6 l-5.5,6 l-5.5,-6z" fill="${c}"/>`;
    p += `<circle cx="${x + 22}" cy="${f(yy + 16)}" r="6" fill="color-mix(in srgb, var(--mark-magenta) 10%, var(--bg))"/>`;
    for (const [dx, dy] of [[10, 8], [34, 8], [10, 26], [34, 26]]) p += `<rect x="${x + dx - 2.5}" y="${f(yy + dy - 2.5)}" width="5" height="5" transform="rotate(45 ${x + dx} ${f(yy + dy)})" fill="color-mix(in srgb, var(--mark-magenta) 10%, var(--bg))"/>`;
    p += "</g>";
  }
  return p;
}

/** A marigold (cempasúchil): ruffled rings of petals. */
function marigold(x: number, y: number, rad: number) {
  let m = "";
  const rings: [number, string][] = [[1, "color-mix(in srgb, var(--attention) 70%, var(--danger))"], [0.7, "var(--attention)"], [0.4, "color-mix(in srgb, var(--attention) 60%, var(--hs-snow))"]];
  for (const [k, c] of rings) {
    for (let a = 0; a < 360; a += 40) {
      const t = (a * Math.PI) / 180;
      m += `<circle cx="${f(x + Math.cos(t) * rad * k * 0.55)}" cy="${f(y + Math.sin(t) * rad * k * 0.55)}" r="${f(rad * k * 0.5)}" fill="${c}"/>`;
    }
  }
  return m;
}

function diaDeMuertos() {
  const r = seeded(29);
  let s = sky("--mark-magenta", 10);
  s += papelPicado(4, ["var(--mark-magenta)", "var(--attention)", "var(--mark-teal)", "var(--mark-violet)", "var(--action)", "var(--success)"]);
  s += `<path d="M0,178 Q400,166 800,176 T1600,172 V200 H0Z" fill="color-mix(in srgb, var(--attention) 30%, var(--bg))"/>`;
  // Candles in the middle, marigolds all along the ground.
  const candle = (x: number, h: number, d: number) =>
    `<rect x="${x - 7}" y="${190 - h}" width="14" height="${h}" rx="2" fill="${SNOW}" stroke="var(--line-strong)" stroke-width="1"/>` + flame(x, 190 - h - 7, d);
  s += candle(740, 46, 0) + candle(770, 62, 0.4) + candle(830, 56, 0.8) + candle(860, 40, 1.2);
  for (let i = 0; i < 40; i++) {
    const x = r() * W;
    if (x > 720 && x < 880) continue;
    s += marigold(x, 178 + r() * 16, 10 + r() * 8);
  }
  s += marigold(800, 182, 18);
  return s;
}

/** A clay oil lamp (diya) with its flame. */
function diya(x: number, y: number, d: number) {
  return (
    `<path d="M${x - 18},${y} Q${x},${y + 18} ${x + 18},${y} Q${x + 22},${y - 4} ${x + 26},${y - 6} Q${x + 10},${y - 2} ${x},${y - 2} Q${x - 10},${y - 2} ${x - 18},${y}Z" fill="color-mix(in srgb, var(--danger) 70%, var(--hs-wood))"/>` +
    `<path d="M${x - 16},${y + 2} Q${x},${y + 14} ${x + 16},${y + 2}" stroke="var(--attention)" stroke-width="2" fill="none"/>` +
    flame(x + 20, y - 12, d)
  );
}

/** A round rangoli: rings of petals in bright colours. */
function rangoli(x: number, y: number) {
  const cols = ["var(--mark-magenta)", "var(--attention)", "var(--mark-teal)", "var(--mark-violet)", "var(--danger)"];
  let g = `<g transform="translate(${x},${y}) scale(1,0.38)">`;
  [64, 48, 32, 18].forEach((rad, k) => {
    g += `<circle r="${rad}" fill="${cols[k]}"/>`;
    const n = 8 + k * 2;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      g += `<ellipse cx="${f(Math.cos(t) * rad)}" cy="${f(Math.sin(t) * rad)}" rx="7" ry="7" fill="${cols[(k + 2) % cols.length]}"/>`;
    }
  });
  return g + `<circle r="7" fill="var(--hs-snow)"/></g>`;
}

function diwali() {
  const r = seeded(37);
  let s = sky("--mark-violet", 22);
  for (let i = 0; i < 50; i++) {
    s += `<circle class="hs-tw" ${delay(r() * 3)} cx="${f(r() * W)}" cy="${f(r() * 120)}" r="${f(0.8 + r() * 1.2)}" fill="${SNOW}" opacity=".8"/>`;
  }
  s += lights(["var(--attention)", "color-mix(in srgb, var(--attention) 50%, var(--hs-snow))", "var(--attention)", "var(--danger)"]);
  // Star lanterns (akash kandil) hanging from the top.
  const kandil = (x: number, drop: number, sz: number, c: string, d: number) => {
    let k = `<g class="hs-hg" ${delay(d)}><line x1="${x}" y1="0" x2="${x}" y2="${f(drop)}" stroke="var(--attention)" stroke-width="1.5"/>`;
    k += star5(x, drop + sz, sz, c) + `<circle cx="${x}" cy="${f(drop + sz)}" r="${f(sz * 0.3)}" fill="var(--attention)"/>`;
    for (let t = -1; t <= 1; t++) k += `<line x1="${f(x + t * 3)}" y1="${f(drop + sz * 1.8)}" x2="${f(x + t * 4)}" y2="${f(drop + sz * 2.6)}" stroke="${c}" stroke-width="1.6"/>`;
    return k + "</g>";
  };
  s += kandil(430, 30, 20, "var(--mark-magenta)", 0) + kandil(1170, 30, 20, "var(--danger)", 1.2) + kandil(240, 50, 16, "var(--success)", 2.2) + kandil(1380, 50, 16, "var(--mark-teal)", 0.6);
  s += `<rect x="0" y="176" width="${W}" height="24" fill="color-mix(in srgb, var(--mark-violet) 30%, var(--bg))"/>`;
  s += rangoli(800, 178);
  for (let i = 0; i < 18; i++) {
    const x = 60 + i * 86 + (r() - 0.5) * 10;
    if (x > 690 && x < 910) continue;
    s += diya(x, 186, (i * 0.31) % 1.4);
  }
  return s;
}

/** Holidays that have a drawn scene. Every holiday in lib/holidays.ts has one. */
export const SCENE_IDS = [
  "winter", "hanukkah", "kwanzaa", "new-year", "thanksgiving",
  "lunar-new-year", "valentines", "eid-al-fitr", "pi-day", "st-patricks", "holi",
  "easter", "earth-day", "eid-al-adha", "pride", "juneteenth", "independence-day",
  "halloween", "dia-de-muertos", "diwali",
];

/** The scene's SVG markup, or null for a holiday without one. */
export function sceneMarkup(id: string, step: number): string | null {
  let body: string;
  switch (id) {
    case "winter": body = winter(); break;
    case "hanukkah": body = hanukkah(step); break;
    case "kwanzaa": body = kwanzaa(step); break;
    case "new-year": body = newYear(); break;
    case "thanksgiving": body = thanksgiving(); break;
    case "lunar-new-year": body = lunarNewYear(); break;
    case "valentines": body = valentines(); break;
    case "eid-al-fitr": body = eidAlFitr(); break;
    case "pi-day": body = piDay(); break;
    case "st-patricks": body = stPatricks(); break;
    case "holi": body = holi(); break;
    case "easter": body = easter(); break;
    case "earth-day": body = earthDay(); break;
    case "eid-al-adha": body = eidAlAdha(); break;
    case "pride": body = pride(); break;
    case "juneteenth": body = juneteenth(); break;
    case "independence-day": body = independenceDay(); break;
    case "halloween": body = halloween(); break;
    case "dia-de-muertos": body = diaDeMuertos(); break;
    case "diwali": body = diwali(); break;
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
