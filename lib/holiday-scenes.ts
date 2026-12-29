// The drawn holiday scenes (ADR-0007, wireframe proposals/wireframes/
// holiday-moments.html). Each is a flat SVG picture in a band under the
// header on the home page, with one line under it.
//
// Drawn on a 1600 × 200 canvas, always as tall as its band and centred, so the
// main piece sits near x = 800 and phones show the middle. On screens wider
// than the picture it carries on to both sides (`panorama`): scaling it up to
// fill the width would cut off its top and bottom.
// Every colour is a design token, read through CSS variables. The markup is
// built from constants in this file only (no visitor input), which is why
// the band may inject it as HTML.
//
// Motion is opt-in by class, and globals.css only animates them under
// `prefers-reduced-motion: no-preference`:
//   .hs-tw  twinkle (night stars)           .hs-gl  slow glow (string lights)
//   .hs-bu  firework burst                  .hs-sw  sway (bats)
// `--d` on an element staggers its start.

const W = 1600;
const H = 200;
const SNOW = "var(--hs-snow)";

/** A small seeded random, so each scene draws the same every visit. */
function seeded(seed: number) {
  let v = seed;
  return () => (v = (v * 9301 + 49297) % 233280) / 233280;
}

/**
 * A picture with a copy of itself on each side, for wide screens. The copies
 * are mirrored so hills and ground meet at the seams. CSS hides them where the
 * picture already fills the width, and sizes it by its height.
 */
function panorama(body: string, height: number) {
  const side = (x: number) =>
    `<use class="hs-side" href="#hs-art" transform="translate(${x}) scale(-1 1)"/>`;
  // Ends of hills lie flat, so a mirrored copy carries on without a corner.
  return (
    `<svg viewBox="0 0 ${W} ${height}" aria-hidden="true" focusable="false">` +
    `<svg id="hs-art" width="${W}" height="${height}">${body}</svg>` +
    `${side(0)}${side(2 * W)}</svg>`
  );
}

/** For what a scene has only one of (the moon): left out of the copies. */
const once = (s: string) => `<g style="display:var(--hs-once,inline)">${s}</g>`;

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

/** A string of bulbs draped across the top. Each bulb is a `.hs-bulb`. */
function lights(colors: string[], sag = 26, from = 0, to = W) {
  const seg = 320;
  const y0 = -6;
  let d = "";
  let bulbs = "";
  let n = 0;
  for (let x0 = from; x0 < to; x0 += seg) {
    const x1 = x0 + seg;
    const cx = x0 + seg / 2;
    const cy = y0 + sag * 2;
    d += `M${x0},${y0} Q${cx},${cy} ${x1},${y0} `;
    for (let t = 0.06; t < 1; t += 46 / seg) {
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y0;
      const c = colors[n % colors.length];
      bulbs +=
        `<g class="hs-bulb"><rect x="${f(x - 2.5)}" y="${f(y + 1)}" width="5" height="4" fill="var(--ink-soft)"/>` +
        `<g class="hs-gl" ${delay((n * 0.53) % 4)}><circle cx="${f(x)}" cy="${f(y + 9)}" r="9" fill="${c}" opacity=".22"/>` +
        `<ellipse cx="${f(x)}" cy="${f(y + 9)}" rx="4.5" ry="6.5" fill="${c}"/></g></g>`;
      n++;
    }
  }
  return `<path d="${d}" fill="none" stroke="var(--ink-soft)" stroke-width="1.5"/>${bulbs}`;
}

/** Christmas has no band (ADR-0016): lights hang under the header… */
export function christmasLights() {
  const colors = ["--danger", "--attention", "--action", "--success", "--mark-magenta"];
  return `<svg viewBox="0 0 ${W} 40" aria-hidden="true">${lights(colors.map((c) => `var(${c})`), 18, -W, 2 * W)}</svg>`;
}

/** …and trees stand in the snow on the footer's line. */
export function christmasTrees() {
  const r = seeded(5);
  let s = `<path d="M0,104 C130,104 347,91 520,100 C693,109 873,109 1060,98 C1247,87 1465,92 1600,92 V122 H0Z" fill="var(--snow)"/>`;
  const trees: [number, number, number][] = [
    [60, 106, 64], [250, 107, 74], [306, 104, 48], [490, 105, 88], [668, 106, 50],
    [742, 108, 100], [812, 106, 60], [900, 106, 78], [1170, 104, 82], [1330, 100, 60],
    [1385, 102, 90], [1540, 104, 72],
  ];
  for (const [x, b, h] of trees) s += tree(x, b, h, r);
  s +=
    `<rect x="700" y="90" width="22" height="18" fill="var(--danger)"/><rect x="709" y="90" width="4" height="18" fill="var(--attention)"/>` +
    `<rect x="766" y="86" width="26" height="22" fill="var(--action)"/><rect x="777" y="86" width="4" height="22" fill="var(--snow)"/>`;
  s += `<path d="M0,112 C200,112 533,105 800,110 C1067,115 1400,108 1600,108 V122 H0Z" fill="var(--snow)"/>`;
  // Four more than the ground needs, for the star on the tallest tree.
  return panorama(`<g transform="translate(0 4)">${s}</g>`, 124);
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
  s += once(`<circle cx="1040" cy="58" r="34" fill="color-mix(in srgb, var(--attention) 35%, var(--hs-snow))"/>`);
  const ink = "var(--hs-city)";
  // Bare, twisty trees at the edges.
  const bare = (x: number, dir: number) =>
    `<path d="M${x},200 C${x + dir * 6},150 ${x - dir * 8},120 ${x + dir * 4},80 M${x + dir * 2},120 Q${x + dir * 30},100 ${x + dir * 52},104 M${x - dir * 2},100 Q${x - dir * 26},84 ${x - dir * 40},62 M${x + dir * 3},88 Q${x + dir * 22},66 ${x + dir * 30},46" stroke="${ink}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += bare(160, 1) + bare(420, -1) + bare(1240, 1) + bare(1480, -1);
  s += `<path d="M0,184 C200,184 533,174 800,182 C1067,190 1400,178 1600,178 V200 H0Z" fill="${ink}"/>`;
  // Bats, flapping in place.
  const bat = (x: number, y: number, sz: number, d: number) =>
    `<g transform="translate(${f(x)},${f(y)}) scale(${f(sz / 20)})"><path class="hs-sw" ${delay(d)} d="M0,0 q-6,-8 -14,-6 q-4,0 -6,4 q4,-1 6,2 q3,-3 6,0 q3,-3 6,2 q2,-2 2,-2 q0,0 2,2 q3,-5 6,-2 q3,-3 6,0 q2,-3 6,-2 q-2,-4 -6,-4 q-8,-2 -14,6z" fill="${ink}"/></g>`;
  s += bat(600, 40, 34, 0) + bat(700, 70, 26, 1.1) + bat(900, 36, 30, 2) + bat(1150, 96, 24, 0.6) + bat(300, 54, 24, 1.6);
  s += jackOLantern(740, 190, 44, 0) + jackOLantern(812, 190, 34, 1.4) + jackOLantern(870, 190, 26, 2.6) + jackOLantern(260, 188, 26, 0.8) + jackOLantern(1360, 188, 30, 2);
  return s;
}

const SCENES: Record<string, () => string> = {
  "independence-day": independenceDay,
  halloween,
};

/** Holidays that have a drawn scene. The others have no band. */
export const SCENE_IDS = Object.keys(SCENES);

/** The scene's SVG markup, or null for a holiday without one. */
export const sceneMarkup = (id: string) => (SCENES[id] ? panorama(SCENES[id](), H) : null);
