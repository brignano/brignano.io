// Snow that reacts to you (ADR-0016), all winter, and a snowman (ADR-0022). Flakes fall behind the page and settle on
// the elements marked `data-snow`. Pass the pointer along settled snow (or
// swipe along it on a phone) and it rolls up into a ball in front of you, off
// the edge, and on to the next thing. A ball that rolls into another hops on
// top and they make a snowman. No click needed.
//
// The rule: it can touch everything and block nothing.
//   - Flakes and settled snow are painted behind the content, never over text.
//   - With a mouse, nothing here takes the pointer except a ball at rest (it can
//     be picked up). On touch, a strip above each ledge that stops short of any
//     link or button listens for sideways swipes; up and down still scrolls.
//   - A ball only comes to rest where it covers no text or control; anywhere
//     else it crumbles.
//
// Settled snow is one SVG path per ledge, placed in the document so it scrolls
// natively with the page. Only the falling flakes are on a (fixed) canvas.
// Colours are CSS (`.snow-*` in globals.css), so a theme switch just works.

type Rect = { left: number; top: number; right: number; bottom: number };

type Ledge = {
  el: HTMLElement;
  left: number; // page coordinates of the ledge's top edge
  top: number;
  width: number;
  radius: number;
  cap: number; // deepest the snow gets
  wide: boolean;
  h: Float32Array; // snow depth per column
  svg: SVGSVGElement;
  fill: SVGPathElement;
  crest: SVGPathElement; // the outline, along the top only
  hit: HTMLDivElement;
  dirty: boolean;
  shown: boolean; // its section has finished fading in
  sent: number; // flakes sent to it so far, of `due`
  due: number;
};

type Flake = { x: number; y: number; r: number; v: number; phase: number; lands: boolean };
/** A flake on its way to one ledge, in page coordinates. */
type Sent = { l: Ledge; x: number; y: number; r: number; v: number; age: number; area: number };
type Bit = { x: number; y: number; vx: number; vy: number; r: number; life: number };

type Ball = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  turn: number;
  mode: "held" | "flying" | "resting";
  ledge: Ledge | null;
  on: Ball | null;
  el: HTMLDivElement;
  spin: SVGGElement;
};

const COL = 4;
const MAX_BALL = 28;
const HEAD = 0.78; // a snowman's head, next to the ball under it
const MAX_BALLS = 8;
const PACK = 1.8; // how much ball a given amount of snow makes
const GRAVITY = 1700;
const GATHER = 24; // seconds for a ledge to collect its first snow
const EASES_AFTER = 45; // seconds of full snowfall
const SHOW_AFTER = 3.5; // seconds before the snowman throws one by himself
const THREW_KEY = "snowman-threw";
const SPLAT =
  `<path d="M0,-32C9,-38 17,-28 24,-23C33,-22 29,-9 33,0C39,8 27,15 24,24C19,34 9,27 0,33C-9,38 -15,27 -24,23C-34,20 -28,9 -32,0C-37,-9 -27,-16 -22,-23C-17,-32 -8,-27 0,-32Z"/>` +
  `<circle cx="41" cy="-14" r="4"/><circle cx="-39" cy="19" r="5"/><circle cx="11" cy="43" r="3.5"/><circle cx="-21" cy="-40" r="3"/>`;
const SNOW_BELOW = 1; // the snow starts just under the edge, on its border
const HIT = 28;
const NS = "http://www.w3.org/2000/svg";

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** How far a rounded corner has dropped below the top edge at column x. */
function drop(l: Ledge, x: number) {
  const d = Math.min(x, l.width - x);
  if (d >= l.radius) return 0;
  const k = l.radius - Math.max(d, 0);
  return l.radius - Math.sqrt(Math.max(0, l.radius * l.radius - k * k));
}

/** The deepest snow can sit at column x: none on a steep corner, tapering in. */
function limit(l: Ledge, x: number) {
  if (drop(l, x) > l.radius * 0.45) return 0;
  const edge = Math.min(x, l.width - x) - (l.radius > 12 ? l.radius * 0.17 : 0);
  return l.cap * Math.sqrt(clamp(edge / 18, 0, 1));
}

export function startSnow(): () => void {
  const root = document.documentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const layer = document.createElement("div");
  layer.className = "snow";
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("data-print-hide", "");
  const canvas = document.createElement("canvas");
  canvas.className = "snow-sky";
  layer.append(canvas);
  document.body.append(layer);
  root.setAttribute("data-snowing", "");
  const ctx = canvas.getContext("2d");

  let vw = 0;
  let vh = 0;
  let ledges: Ledge[] = [];
  let keepClear: Rect[] = [];
  const flakes: Flake[] = [];
  const bits: Bit[] = [];
  let sent: Sent[] = [];
  let balls: Ball[] = [];
  let held: { ball: Ball; id: number; px: number; py: number; t: number } | null = null;
  let wind = 0;

  // ── Measuring the page ────────────────────────────────────────────────

  function makeLedge(el: HTMLElement): Ledge {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "snow-pile");
    const fill = document.createElementNS(NS, "path");
    const crest = document.createElementNS(NS, "path");
    crest.setAttribute("class", "snow-crest");
    svg.append(fill, crest);
    const hit = document.createElement("div");
    hit.className = "snow-hit";
    layer.append(svg, hit);
    const l: Ledge = {
      el, svg, fill, crest, hit,
      left: 0, top: 0, width: 0, radius: 0, cap: 0, wide: false,
      h: new Float32Array(0), dirty: true, shown: false, sent: 0, due: 0,
    };
    // Phones nudge a touch to the nearest thing that can be clicked. Without a
    // click listener the snow doesn't count, and the button below wins.
    if (!still) hit.addEventListener("click", () => {});
    return l;
  }

  function measure() {
    vw = root.clientWidth;
    vh = window.innerHeight;
    const sx = window.scrollX;
    const sy = window.scrollY;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Text and controls: what a ball may not cover, and what the snow's
    // pointer strip must stop short of.
    const page = (r: DOMRect): Rect => ({
      left: r.left + sx, top: r.top + sy, right: r.right + sx, bottom: r.bottom + sy,
    });
    const controls = [...document.querySelectorAll("a, button, input, textarea")]
      .filter((e) => !layer.contains(e))
      .map((e) => page(e.getBoundingClientRect()))
      .filter((r) => r.right > r.left);
    keepClear = [...controls];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.nodeValue?.trim()) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) keepClear.push(page(r));
    }

    const found = [...document.querySelectorAll<HTMLElement>("[data-snow]")];
    for (const l of ledges) {
      if (!found.includes(l.el)) { l.svg.remove(); l.hit.remove(); }
    }
    ledges = found.map((el) => {
      const l = ledges.find((x) => x.el === el) ?? makeLedge(el);
      const r = page(el.getBoundingClientRect());
      const width = r.right - r.left;
      // Not until the section has finished sliding in (components/
      // scroll-reveal.tsx), or snow would settle beside where it ends up.
      const slide = root.classList.contains("js-reveal") ? el.closest("[data-aos]") : null;
      const style = slide && getComputedStyle(slide);
      const hidden = !!style && (style.opacity !== "1" || !new DOMMatrix(style.transform).isIdentity);
      l.shown = width > 0 && !hidden;
      l.svg.style.display = l.hit.style.display = l.shown ? "" : "none";
      if (l.left === r.left && l.top === r.top && l.width === width) return l;
      const fresh = l.width !== width;
      l.left = r.left;
      l.top = r.top;
      l.width = width;
      l.wide = width > Math.min(560, vw * 0.8);
      l.radius = Math.min(
        parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
        width / 2,
        (r.bottom - r.top) / 2,
      );
      l.cap = l.wide ? 11 : clamp(width * 0.11, 6, 16);
      if (fresh) {
        l.h = new Float32Array(Math.max(2, Math.round(width / COL) + 1));
        // It starts bare and collects once it's on screen (`gather`). Where
        // nothing may move, a still dusting is there from the start.
        l.sent = 0;
        l.due = Math.round(clamp(width / 1.8, 40, 420));
        for (let i = 0; still && i < l.h.length; i++) {
          const wave = 0.7 + 0.18 * Math.sin(i * 0.11 + l.top) + 0.11 * Math.sin(i * 0.37);
          l.h[i] = limit(l, i * COL) * wave;
        }
      }
      // The strip ends where the next control above begins.
      let reach = HIT;
      for (const c of controls) {
        if (c.right > r.left && c.left < r.right && c.bottom <= r.top + 1) {
          reach = Math.min(reach, r.top - c.bottom);
        }
      }
      // A round ledge (the photo) needs the strip to come down its shoulders.
      const lip = l.radius > 20 ? l.radius * 0.3 : 0;
      Object.assign(l.hit.style, {
        left: `${l.left}px`, top: `${l.top - reach}px`,
        width: `${width}px`, height: `${Math.max(0, reach + lip)}px`,
      });
      l.dirty = true;
      return l;
    });
  }

  // ── Drawing settled snow ──────────────────────────────────────────────

  function drawLedge(l: Ledge) {
    l.dirty = false;
    const pad = l.cap + 4;
    const lip = Math.ceil(l.radius * 0.5) + SNOW_BELOW;
    l.svg.setAttribute("width", String(l.width));
    l.svg.setAttribute("height", String(pad + lip));
    l.svg.style.transform = `translate(${l.left}px, ${l.top - pad}px)`;
    let d = "";
    let top = "";
    let run: [number, number, number][] = [];
    const flush = () => {
      if (run.length > 2) {
        let line = `${run[0][0]},${run[0][2].toFixed(1)}`;
        for (let i = 0; i < run.length - 1; i++) {
          const [x, y] = run[i];
          const [nx, ny] = run[i + 1];
          line += `Q${x},${y.toFixed(1)} ${(x + nx) / 2},${((y + ny) / 2).toFixed(1)}`;
        }
        const end = run[run.length - 1];
        line += `L${end[0]},${end[2].toFixed(1)}`;
        top += `M${line}`;
        d += `M${line}`;
        for (let i = run.length - 2; i > 0; i--) d += `L${run[i][0]},${run[i][2].toFixed(1)}`;
        d += "Z";
      }
      run = [];
    };
    for (let i = 0; i < l.h.length; i++) {
      const x = Math.min(i * COL, l.width);
      if (l.h[i] < 0.4) { flush(); continue; }
      const base = pad + drop(l, x);
      run.push([x, base - l.h[i], base + SNOW_BELOW]);
    }
    flush();
    l.fill.setAttribute("d", d);
    l.crest.setAttribute("d", top);
  }

  /** Snow slides off its own peaks, so piles stay soft mounds. */
  function settle(l: Ledge) {
    const { h } = l;
    for (let i = 1; i < h.length; i++) {
      const diff = h[i] - h[i - 1];
      if (Math.abs(diff) > 1.1) {
        const m = (diff - Math.sign(diff) * 1.1) * 0.25;
        h[i] -= m;
        h[i - 1] += m;
        l.dirty = true;
      }
    }
    for (let i = 0; i < h.length; i++) h[i] = Math.min(h[i], limit(l, i * COL));
  }

  /**
   * Snow lands spread out and goes on more slowly as it nears the deepest it
   * can get, so it builds as an even blanket rather than a row of bumps.
   */
  function addSnow(l: Ledge, x: number, area: number) {
    const mid = Math.round((x - l.left) / COL);
    const reach = 7;
    for (let k = -reach; k <= reach; k++) {
      const i = mid + k;
      if (i < 0 || i >= l.h.length) continue;
      const most = limit(l, i * COL);
      if (most <= 0) continue;
      const room = clamp((1 - l.h[i] / most) * 2, 0, 1);
      const share = (1 + Math.cos((Math.PI * k) / (reach + 1))) / (2 * (reach + 1));
      l.h[i] = Math.min(most, l.h[i] + (area / COL) * share * room);
    }
    l.dirty = true;
  }

  /** Takes the snow a ball of radius r touches; returns how much. */
  function takeSnow(l: Ledge, x: number, r: number) {
    let area = 0;
    const from = Math.floor((x - r - l.left) / COL);
    const to = Math.ceil((x + r - l.left) / COL);
    for (let i = Math.max(0, from); i <= Math.min(l.h.length - 1, to); i++) {
      const cut = Math.max(0, l.h[i] - 0.2);
      area += cut * COL;
      l.h[i] -= cut;
    }
    if (area > 0) l.dirty = true;
    return area;
  }

  // ── Snowballs ─────────────────────────────────────────────────────────

  function makeBall(x: number, y: number, r: number): Ball {
    const el = document.createElement("div");
    el.className = "snow-ball";
    el.innerHTML =
      `<svg viewBox="-52 -52 104 104">` +
      `<path class="snow-ball-body" d="M0,-50C29,-51 50,-28 50,1C50,30 28,50 -1,50C-30,50 -50,28 -50,-1C-49,-30 -28,-49 0,-50Z"/>` +
      `<path class="snow-ball-shade" d="M46,-19C58,22 27,54 -14,48C24,42 45,18 46,-19Z"/>` +
      `<g class="snow-ball-marks"><path d="M-26,-14q7,-7 15,-3M12,-30q8,0 12,6M-8,20q8,6 17,1M-34,14q3,6 8,8"/></g>` +
      `<g class="snow-ball-face"><circle cx="-15" cy="-13" r="5"/><circle cx="15" cy="-13" r="5"/>` +
      `<path class="snow-ball-nose" d="M-2,-3L30,5L-2,9Z"/><path class="snow-ball-smile" d="M-18,20Q0,34 18,20"/></g></svg>`;
    layer.append(el);
    const ball: Ball = {
      x, y, r, vx: 0, vy: 0, turn: 0, mode: "held", ledge: null, on: null,
      el, spin: el.querySelector<SVGGElement>(".snow-ball-marks")!,
    };
    el.addEventListener("pointerdown", (e) => {
      if (held || e.button !== 0) return;
      e.preventDefault();
      hold(ball, e);
    });
    balls.push(ball);
    if (balls.length > MAX_BALLS) {
      const old = balls.find((b) => b.mode === "resting");
      if (old) crumble(old);
    }
    return ball;
  }

  function placeBall(b: Ball) {
    const size = b.r * 2.08;
    b.el.style.width = b.el.style.height = `${size}px`;
    b.el.style.transform = `translate(${b.x - size / 2}px, ${b.y - size / 2}px)`;
    b.spin.setAttribute("transform", `rotate(${b.turn.toFixed(1)})`);
    b.el.toggleAttribute("data-resting", b.mode === "resting");
    // The top of a stack gets a face: two balls make a snowman.
    b.el.toggleAttribute("data-face", b.mode === "resting" && !!b.on && !topper(b));
  }

  function puff(x: number, y: number, r: number, vx = 0, vy = 0) {
    const n = Math.round(clamp(r * 0.9, 5, 30));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 30 + Math.random() * (60 + r * 5);
      bits.push({
        x: x + Math.cos(a) * r * 0.5, y: y + Math.sin(a) * r * 0.5,
        vx: Math.cos(a) * s + vx * 0.25, vy: Math.sin(a) * s - 60 - Math.abs(vy) * 0.12,
        r: 1 + Math.random() * clamp(r * 0.13, 1, 4), life: 0.5 + Math.random() * 0.5,
      });
    }
  }

  function removeBall(b: Ball) {
    b.el.remove();
    balls = balls.filter((o) => o !== b);
    for (const o of balls) if (o.on === b) letFall(o);
  }

  function crumble(b: Ball) {
    puff(b.x, b.y, b.r, b.vx, b.vy);
    if (b.ledge) {
      for (let k = -1; k <= 1; k++) addSnow(b.ledge, b.x + k * b.r * 0.7, b.r * b.r * 0.6);
    }
    removeBall(b);
  }

  function letFall(b: Ball) {
    b.mode = "flying";
    b.on = null;
    b.ledge = null;
  }

  function hold(b: Ball, e: PointerEvent) {
    for (const o of balls) if (o.on === b) letFall(o);
    b.mode = "held";
    b.on = null;
    b.ledge = null;
    b.vx = b.vy = 0;
    held = { ball: b, id: e.pointerId, px: e.clientX, py: e.clientY, t: performance.now() };
    root.setAttribute("data-snow-held", "");
  }

  /** The topmost thing on a ball, if something is stacked on it. */
  const topper = (b: Ball) => balls.find((o) => o.on === b);

  /** Packs snow onto a ball, but never so much that it would cover words. */
  function grow(b: Ball, area: number) {
    if (area <= 0) return;
    const r = Math.min(MAX_BALL, Math.sqrt(b.r * b.r + (area * PACK) / Math.PI));
    if (b.ledge && !isClear(b.x, b.ledge.top - r + 2, r)) return;
    b.r = r;
  }

  /** The pointer went from one point to another (page coordinates). */
  function sweep(x0: number, y0: number, x1: number, y1: number, dt: number) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dir = Math.sign(dx);
    const vx = clamp(dx / dt, -650, 650);
    const vy = clamp(dy / dt, -900, 900);
    const along = Math.abs(dx) > Math.abs(dy) * 0.6;
    // Small steps, so a fast pass still touches all the snow on its way.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6));
    for (let s = 1; s <= steps; s++) {
      const x = x0 + (dx * s) / steps;
      const y = y0 + (dy * s) / steps;
      for (const l of ledges) {
        if (x < l.left - 4 || x > l.left + l.width + 4) continue;
        const top = l.top + drop(l, x - l.left);
        if (y < top - l.cap - 12 || y > top + 8) continue;
        const got = takeSnow(l, x + dir * 4, 7);
        if (got < 2) continue;
        // Crossing it, or brushing it off something round: a bit of powder.
        if (!along || l.radius > 20) {
          if (got > 10) puff(x, top - 4, 5, vx, 0);
          continue;
        }
        const ahead = balls.find(
          (b) => b.mode === "resting" && b.ledge === l && Math.abs(b.x - x) < b.r + 18,
        );
        const b = ahead ?? makeBall(x, top, Math.sqrt((got * PACK) / Math.PI));
        if (ahead) grow(b, got);
        b.mode = "resting";
        b.ledge = l;
        b.vx = vx;
        if ((b.x - x) * dir < b.r) b.x = x + dir * b.r;
      }
    }
    // Balls get shoved, or flicked up. Coming up to one slowly leaves it be,
    // so it can be picked up.
    if (Math.hypot(dx, dy) / dt < 140) return;
    for (const b of balls) {
      if (b.mode === "held" || Math.hypot(b.x - x1, b.y - y1) > b.r + 6) continue;
      const on = topper(b);
      if (on) letFall(on);
      if (along) {
        if (b.on) letFall(b);
        b.vx = vx;
        if ((b.x - x1) * dir < b.r * 0.8) b.x = x1 + dir * b.r * 0.8;
      } else if (vy < 0) {
        letFall(b);
        b.vx = vx * 0.6;
        b.vy = Math.min(vy, -320);
      }
    }
  }

  let seen: { id: number; x: number; y: number; t: number } | null = null;

  function move(e: PointerEvent) {
    const now = performance.now();
    if (held) {
      if (e.pointerId !== held.id) return;
      const b = held.ball;
      const dt = Math.max(0.004, (now - held.t) / 1000);
      const dx = e.clientX - held.px;
      b.vx = b.vx * 0.6 + (dx / dt) * 0.4;
      b.vy = b.vy * 0.6 + ((e.clientY - held.py) / dt) * 0.4;
      b.x = e.clientX + window.scrollX;
      b.y = e.clientY + window.scrollY;
      b.turn += (dx / b.r) * 57;
      Object.assign(held, { px: e.clientX, py: e.clientY, t: now });
      return;
    }
    const x = e.clientX + window.scrollX;
    const y = e.clientY + window.scrollY;
    const from = seen;
    seen = { id: e.pointerId, x, y, t: now };
    if (!from || from.id !== e.pointerId || now - from.t > 250) return;
    if (e.pointerType === "mouse") {
      wind = clamp(wind + e.movementX * 0.5, -70, 70);
      if (e.buttons) return; // selecting text, not playing
    }
    sweep(from.x, from.y, x, y, Math.max(0.006, (now - from.t) / 1000));
  }

  /** Touch only: a finger landing starts a new stroke. */
  function touchDown(e: PointerEvent) {
    if (e.pointerType === "mouse") return;
    seen = {
      id: e.pointerId, x: e.clientX + window.scrollX, y: e.clientY + window.scrollY,
      t: performance.now(),
    };
  }

  function release(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const b = held.ball;
    // Held still before letting go: it drops, rather than keeping old speed.
    if (performance.now() - held.t > 90) b.vx = b.vy = 0;
    b.vx = clamp(b.vx, -1800, 1800);
    b.vy = clamp(b.vy, -1500, 1500);
    b.mode = "flying";
    held = null;
    root.removeAttribute("data-snow-held");
    if (b.r < 6) crumble(b);
  }

  /** Whether a ball here would cover no words and no controls. */
  function isClear(x: number, y: number, r: number) {
    const k = r * 0.88;
    return !keepClear.some(
      (c) => c.right > x - k && c.left < x + k && c.bottom > y - k && c.top < y + k - 2,
    );
  }

  /** Rolling into another ball: hop on top if it fits, or nudge it along. */
  function meet(b: Ball, l: Ledge) {
    for (const o of balls) {
      if (o === b || o.ledge !== l || o.mode !== "resting") continue;
      const gap = o.x - b.x;
      if (Math.abs(gap) > (b.r + o.r) * 0.95 || gap * b.vx <= 0) continue;
      if (b.r < 7) { grow(o, b.r * b.r * 1.7); removeBall(b); return; }
      const head = Math.min(b.r, o.r * HEAD);
      const y = o.y - o.r - head * 0.82;
      if (b.r <= o.r * 1.1 && !topper(o) && !topper(b) && Math.abs(b.vx) > 40 && isClear(o.x, y, head)) {
        b.r = head;
        const over = 14;
        const up = Math.sqrt(2 * GRAVITY * (b.y - y + over));
        letFall(b);
        b.vy = -up;
        b.vx = gap / (up / GRAVITY + Math.sqrt((2 * over) / GRAVITY));
        o.vx = 0;
      } else {
        if (!topper(o)) o.vx = b.vx * 0.7;
        b.x = o.x - Math.sign(gap) * (b.r + o.r) * 0.95;
        b.vx *= -0.2;
      }
      return;
    }
  }

  function stepBall(b: Ball, dt: number) {
    if (b.mode === "resting") {
      const l = b.ledge;
      if (b.on) {
        b.x = b.on.x;
        b.y = b.on.y - b.on.r - b.r * 0.82;
        // The ball under it was pushed along: never leave a head under words.
        if (!isClear(b.x, b.y, b.r)) letFall(b);
        return;
      }
      if (!l) return;
      // Follow the ledge if the page re-flowed, and keep rolling to a stop.
      b.y = l.top - b.r + 2;
      if (Math.abs(b.vx) > 4) {
        b.x += b.vx * dt;
        b.turn += ((b.vx * dt) / b.r) * 57;
        b.vx *= Math.exp(-2.6 * dt);
        grow(b, takeSnow(l, b.x, b.r * 0.5));
        b.y = l.top - b.r + 2; // it just got bigger: still standing on the ledge
        if (b.x < l.left || b.x > l.left + l.width) letFall(b);
        else if (!isClear(b.x, b.y, b.r)) crumble(b);
        else meet(b, l);
      } else if (b.r < 7) {
        // Too small to be a ball: it goes back to being snow.
        addSnow(l, b.x, b.r * b.r * 2);
        removeBall(b);
      }
      return;
    }
    if (b.mode !== "flying") return;
    const bottom = b.y + b.r;
    b.vy += GRAVITY * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.turn += ((b.vx * dt) / b.r) * 40;

    if (b.x < b.r || b.x > vw - b.r) { b.x = clamp(b.x, b.r, vw - b.r); crumble(b); return; }
    if (b.y > window.scrollY + vh + b.r * 2) { removeBall(b); return; }
    if (b.vy <= 0) return;

    // On top of another ball: a gentle drop stacks, a throw smashes.
    for (const o of balls) {
      if (o === b || o.mode !== "resting" || balls.some((q) => q.on === o)) continue;
      if (Math.abs(b.x - o.x) > o.r * 0.8 || bottom > o.y || b.y + b.r < o.y - o.r) continue;
      const head = Math.min(b.r, o.r * HEAD);
      const y = o.y - o.r - head * 0.82;
      if (b.vy < 1100 && Math.abs(b.vx) < 500 && isClear(o.x, y, head)) {
        b.r = head;
        Object.assign(b, { mode: "resting", on: o, ledge: null, x: o.x, y, vx: 0, vy: 0 });
        o.vx = 0;
      } else {
        crumble(b);
      }
      return;
    }
    for (const l of ledges) {
      if (b.x < l.left || b.x > l.left + l.width) continue;
      const top = l.top + drop(l, b.x - l.left);
      if (bottom > top + 3 || b.y + b.r < top) continue;
      b.ledge = l;
      if (b.vy > 1250 || l.radius > 20 || !isClear(b.x, top - b.r, b.r)) { crumble(b); return; }
      b.y = l.top - b.r + 2;
      b.vx = clamp(b.vx * 0.5, -260, 260);
      b.vy = 0;
      b.mode = "resting";
      return;
    }
  }

  // ── Falling snow ──────────────────────────────────────────────────────

  function newFlake(anywhere: boolean): Flake {
    const near = Math.random();
    return {
      x: Math.random() * vw,
      y: anywhere ? Math.random() * vh : -6,
      r: 1.1 + near * 2.1,
      v: 22 + near * 40,
      phase: Math.random() * 6.3,
      lands: near > 0.35,
    };
  }

  /**
   * A ledge that has come on screen is bare. Send it a few seconds of extra
   * flakes, so its snow is seen landing. What it collects stays when it
   * scrolls away, and a half-covered one carries on when it comes back.
   */
  function gather(dt: number, sy: number) {
    for (const l of ledges) {
      if (!l.shown || l.sent >= l.due || l.top < sy + 60 || l.top > sy + vh - 24) continue;
      if (Math.random() > (l.due / GATHER) * dt) continue;
      // Golden-ratio steps spread them evenly without looking like a pattern,
      // and of two spots it takes the barer one, so hollows fill in first.
      const spot = (n: number) => ((n * 0.618 + 0.31) % 1) * l.width;
      const deep = (at: number) => l.h[Math.round(at / COL)] ?? 0;
      const [a, b] = [spot(l.sent), spot(l.sent + 0.5)];
      const x = deep(a) <= deep(b) ? a : b;
      const r = 0.9 + Math.random() * 1.2;
      sent.push({
        l, x: l.left + x, y: l.top - 50 - Math.random() * 90, r,
        v: 35 + Math.random() * 35, age: 0,
        area: (l.width * l.cap * 0.75) / l.due,
      });
      l.sent++;
    }
    sent = sent.filter((p) => {
      p.age += dt;
      p.y += p.v * dt;
      const x = p.x - p.l.left;
      if (x < 0 || x > p.l.width) return false;
      if (p.y < p.l.top + drop(p.l, x) - (p.l.h[Math.round(x / COL)] ?? 0)) return true;
      addSnow(p.l, p.x, p.area);
      return false;
    });
  }

  /**
   * Nothing says the snow can be played with, so once per visit, when the
   * first button has some snow, a small ball rolls a little way along it by
   * itself. Anyone who has already moved some snow doesn't need showing.
   */

  // ── The snowman ───────────────────────────────────────────────────────
  // Stands beside the buttons (components/snowman.tsx). Tap him and he throws a
  // snowball at the next thing marked `data-throw`. It adds to the snow on a
  // ledge; on words it sticks behind them, then slides off. Under reduced motion
  // the splat just shows and goes.

  type Shot = {
    x0: number; y0: number; x1: number; y1: number; // from his hand to the target
    up: number; // how high it arcs
    age: number;
    time: number;
    el: HTMLElement;
    hit: HTMLElement;
    ledge?: Ledge;
  };
  let shots: Shot[] = [];
  const man = document.querySelector<HTMLElement>(".snowman");
  let turn = 0;
  let threw = false;
  try {
    threw = sessionStorage.getItem(THREW_KEY) !== null;
  } catch {
    /* storage blocked: he shows it once per page load */
  }

  /** Winds up: leans back, then swings through (degrees). */
  function swing(part: string, back: number, through: number) {
    man?.querySelector(part)?.animate(
      [0, back, through, 0].map((d, i) => ({ transform: `rotate(${d}deg)`, offset: [0, 0.25, 0.5, 1][i] })),
      { duration: 450, easing: "ease-out" },
    );
  }

  function toss() {
    if (!man) return;
    threw = true;
    try {
      sessionStorage.setItem(THREW_KEY, "1");
    } catch {
      /* as above */
    }
    // Only at what can be seen: below the sticky header, above the fold.
    const targets = [...document.querySelectorAll<HTMLElement>("[data-throw]")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.top > 70 && r.bottom < vh + 40;
    });
    if (!targets.length) return;
    const hit = targets[turn++ % targets.length];
    const ledge = ledges.find((l) => l.el === hit);
    const range = document.createRange();
    range.selectNodeContents(hit);
    // A headline is several lines, each its own width: aim at one of them.
    const lines = ledge ? [] : [...range.getClientRects()].filter((r) => r.width > 30);
    const r = lines[Math.floor(Math.random() * lines.length)] ?? hit.getBoundingClientRect();
    const hand = man.querySelector(".sm-throw")!.getBoundingClientRect();
    const x0 = hand.left + 4 + window.scrollX;
    const y0 = hand.top + window.scrollY;
    const x1 = r.left + r.width * (0.2 + Math.random() * 0.6) + window.scrollX;
    const y1 = ledge ? ledge.top + 2 : r.top + r.height * (0.35 + Math.random() * 0.3) + window.scrollY;
    const far = Math.hypot(x1 - x0, y1 - y0);
    const el = document.createElement("div");
    el.className = "snow-shot";
    const shot = { x0, y0, x1, y1, up: 40 + far * 0.16, age: -0.17, time: clamp(far / 900, 0.3, 0.6), el, hit, ledge };
    if (still) return splat(shot);
    swing(".sm-throw", 38, -70);
    swing(".sm-top", 6, -9);
    shots.push(shot);
  }

  function splat({ x0, x1, y1, hit, ledge }: Shot) {
    if (!still) puff(x1, y1, 11, (x1 - x0) * 0.6, 0);
    if (ledge) {
      for (let k = -2; k <= 2; k++) addSnow(ledge, x1 + k * 9, 34);
      if (still) drawLedge(ledge);
      return;
    }
    const mark = document.createElement("div");
    mark.className = "snow-splat";
    mark.innerHTML = `<svg viewBox="-50 -50 100 100"><g transform="rotate(${Math.round(Math.random() * 360)})">${SPLAT}</g></svg>`;
    Object.assign(mark.style, { left: `${x1 - 26}px`, top: `${y1 - 26}px` });
    layer.append(mark);
    const slide = mark.animate(
      still
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
        : [
            { transform: "scale(0.4)", opacity: 1 },
            { transform: "scale(1)", opacity: 1, offset: 0.03 },
            { transform: "translateY(3px)", opacity: 1, offset: 0.6 },
            { transform: "translateY(26px) scale(0.9, 1.15)", opacity: 0 },
          ],
      { duration: 3600, easing: "ease-in" },
    );
    slide.onfinish = () => mark.remove();
    if (!still) {
      hit.animate(
        ["none", "translate(-2px, -1px)", "translate(1px, 1px)", "none"].map((transform) => ({ transform })),
        { duration: 160 },
      );
    }
  }

  function stepShots(dt: number) {
    shots = shots.filter((p) => {
      p.age += dt;
      if (p.age < 0) return true; // still winding up
      if (!p.el.isConnected) layer.append(p.el);
      const k = Math.min(1, p.age / p.time);
      const x = p.x0 + (p.x1 - p.x0) * k;
      const y = p.y0 + (p.y1 - p.y0) * k - 4 * p.up * k * (1 - k);
      p.el.style.transform = `translate(${x - 7.5}px, ${y - 7.5}px)`;
      if (k < 1) return true;
      p.el.remove();
      splat(p);
      return false;
    });
  }

  /** Nothing says he throws, so once per visit he does it by himself. */
  function showOff() {
    if (threw || snowed < SHOW_AFTER || !man) return;
    const r = man.getBoundingClientRect();
    if (r.top > 0 && r.bottom < vh) toss();
  }

  let lastScroll = window.scrollY;
  let snowed = 0; // seconds it has been snowing
  let colour = "";

  function stepSky(t: number, dt: number) {
    if (!ctx) return;
    snowed += dt;
    // Full snowfall while the page is being covered, then only a few flakes.
    const ease = 1 - 0.65 * clamp((snowed - EASES_AFTER) / 20, 0, 1);
    const want = Math.round(clamp((vw * vh) / 9000, 58, 130) * ease);
    while (flakes.length < want) flakes.push(newFlake(true));
    const sy = window.scrollY;
    const scrolled = sy - lastScroll;
    lastScroll = sy;
    wind *= Math.exp(-1.2 * dt);
    // A fast scroll shakes some snow loose.
    if (Math.abs(scrolled) > 30 && ledges.length) {
      const l = ledges[Math.floor(Math.random() * ledges.length)];
      if (l.top > sy && l.top < sy + vh) {
        const x = l.left + Math.random() * l.width;
        if (takeSnow(l, x, 9) > 20) puff(x, l.top - 4, 7, 0, 0);
      }
    }

    ctx.clearRect(0, 0, vw, vh);
    if (tick % 30 === 1) colour = getComputedStyle(canvas).color; // follows the theme
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const p of [...flakes]) {
      // Nearer flakes move more with the page, which gives it some depth.
      p.y -= scrolled * (p.r / 4);
      if (p.y < -20 || p.y > vh + 20) p.y = Math.random() * vh; // a long jump: spread them out again
      const y0 = p.y;
      p.y += p.v * dt;
      p.x += (Math.sin(t * 0.7 + p.phase) * 9 + wind * (p.r / 3)) * dt;
      if (p.x < -5) p.x = vw + 5;
      if (p.x > vw + 5) p.x = -5;

      let landed = false;
      if (p.lands) {
        for (const l of ledges) {
          if (!l.shown) continue;
          const lx = p.x - l.left;
          if (lx < 0 || lx > l.width) continue;
          const top = l.top - sy + drop(l, lx) - (l.h[Math.round(lx / COL)] ?? 0);
          if (y0 > top || p.y < top) continue;
          // A page-wide ledge only catches some, or nothing would fall past it.
          if (l.wide && Math.random() > 0.4) continue;
          addSnow(l, p.x, p.r * p.r * 6);
          landed = true;
          break;
        }
      }
      if (landed || p.y > vh + 6) {
        // More than it wants now: this one was the last of its line.
        if (flakes.length > want) flakes.splice(flakes.indexOf(p), 1);
        else Object.assign(p, newFlake(false));
        continue;
      }
      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, 6.3);
    }
    gather(dt, sy);
    showOff();
    stepShots(dt);
    for (const p of sent) {
      const r = p.r * Math.min(1, p.age * 3); // eases in, rather than appearing
      ctx.moveTo(p.x + r, p.y - sy);
      ctx.arc(p.x, p.y - sy, r, 0, 6.3);
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const p = bits[i];
      p.life -= dt;
      if (p.life <= 0) { bits.splice(i, 1); continue; }
      p.vy += 700 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const r = p.r * Math.min(1, p.life * 3);
      ctx.moveTo(p.x + r, p.y - sy);
      ctx.arc(p.x, p.y - sy, r, 0, 6.3);
    }
    ctx.fill();
  }

  // ── The loop ──────────────────────────────────────────────────────────

  let raf = 0;
  let last = 0;
  let tick = 0;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    tick++;
    if (!held && tick % 60 === 0) measure();
    stepSky(now / 1000, dt);
    for (const b of [...balls]) {
      stepBall(b, dt);
      if (balls.includes(b)) placeBall(b);
    }
    // Settled snow only needs redrawing a few times a second, unless someone
    // is rolling it up or a pile is just forming.
    if (held || balls.length || tick % (sent.length ? 3 : 20) === 0) {
      for (const l of ledges) {
        settle(l);
        if (l.dirty) drawLedge(l);
      }
    }
  }

  function wake() {
    if (still || raf || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function visibility() {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake();
  }
  function relayout() {
    measure();
    for (const l of ledges) if (l.dirty) drawLedge(l);
  }

  /** A section finished sliding in: put its snow where it ended up. */
  function revealed(e: TransitionEvent) {
    if (e.propertyName === "transform" && (e.target as Element).hasAttribute?.("data-aos") && !held) relayout();
  }

  relayout();
  man?.addEventListener("click", toss);
  const ro = new ResizeObserver(relayout);
  ro.observe(document.body);
  window.addEventListener("resize", relayout);
  document.addEventListener("transitionend", revealed);
  if (!still) {
    window.addEventListener("pointerdown", touchDown, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    document.addEventListener("visibilitychange", visibility);
    wake();
  }

  return () => {
    cancelAnimationFrame(raf);
    raf = 0;
    ro.disconnect();
    window.removeEventListener("resize", relayout);
    document.removeEventListener("transitionend", revealed);
    window.removeEventListener("pointerdown", touchDown);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", release);
    document.removeEventListener("visibilitychange", visibility);
    man?.removeEventListener("click", toss);
    root.removeAttribute("data-snowing");
    root.removeAttribute("data-snow-held");
    layer.remove();
  };
}
