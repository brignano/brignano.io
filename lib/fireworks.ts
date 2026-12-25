// A short firework show over the page (ADR-0018): sparks where the ball lands,
// shells that climb and burst, and the first one spells the year. It never
// takes a tap, but a tap while it runs sets off one more where it lands.

const COLORS = ["--attention", "--danger", "--mark-magenta", "--mark-teal", "--action", "--ny-white"];

type Spark = {
  x: number; y: number; vx: number; vy: number;
  age: number; life: number; size: number; color: string;
  /** Where it belongs in the year's digits, for those that spell it. */
  tx?: number; ty?: number;
};
type Shell = { x: number; y: number; vy: number; top: number; color: string; year?: boolean };

/** Points that spell `text`, centred on (0, 0) and `width` wide. */
function spell(text: string, width: number, count: number) {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 160;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `800 150px ${getComputedStyle(document.body).fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 200, 84, 390);
  const px = ctx.getImageData(0, 0, 400, 160).data;
  const on: [number, number][] = [];
  for (let y = 0; y < 160; y += 3) for (let x = 0; x < 400; x += 3) if (px[(y * 400 + x) * 4 + 3] > 128) on.push([x, y]);
  const step = Math.max(1, on.length / count);
  const k = width / 400;
  return Array.from({ length: Math.min(count, on.length) }, (_, i) => {
    const [x, y] = on[Math.floor(i * step)];
    return [(x - 200) * k, (y - 80) * k] as const;
  });
}

/**
 * Starts the show from where the ball hit. `power` (0-1) is how hard: more
 * shells. Calls `done` when the last spark is out; returns a way to stop early.
 */
export function fireworks(host: HTMLElement, from: { x: number; y: number }, power: number, year: string, done: () => void) {
  const canvas = document.createElement("canvas");
  canvas.className = "ny-sky";
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  const colors = COLORS.map((name) => {
    // Lifted towards white: it is night behind them in the light theme too.
    canvas.style.color = `color-mix(in srgb, var(${name}) 65%, var(--ny-white))`;
    return getComputedStyle(canvas).color;
  });
  const any = () => colors[Math.floor(Math.random() * colors.length)];

  const sparks: Spark[] = [];
  const shells: Shell[] = [];
  const spark = (x: number, y: number, angle: number, speed: number, life: number, color: string, size = 2.4) =>
    sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life, size, color });

  const burst = (x: number, y: number, size: number) => {
    const a = any();
    const b = any();
    const n = 70;
    for (let i = 0; i < n; i++) {
      const outer = i % 3 > 0;
      spark(x, y, (i / n) * Math.PI * 2 + Math.random() * 0.1, size * (outer ? 1 : 0.55) * (0.85 + Math.random() * 0.3), 0.9 + Math.random() * 0.7, outer ? a : b);
    }
  };
  const spellYear = (x: number, y: number) => {
    const wide = Math.min(w * 0.86, 720);
    for (const [tx, ty] of spell(year, wide, w < 640 ? 700 : 1200)) {
      const a = Math.random() * Math.PI * 2;
      sparks.push({
        x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, age: 0, life: 2.9 + Math.random() * 0.7,
        size: Math.max(2.4, wide / 200), color: Math.random() < 0.6 ? colors[0] : colors[5], tx: w / 2 + tx, ty: y + ty,
      });
    }
  };

  // The hit: sparks thrown up from the ball.
  for (let i = 0; i < 60 + power * 90; i++) {
    spark(from.x, from.y, -Math.PI * Math.random(), 200 + Math.random() * (500 + power * 500), 0.4 + Math.random() * 0.6, any(), 2.8);
  }
  const launch = (x: number, top: number, year = false) => {
    const g = 900;
    shells.push({ x, y: h, vy: -Math.sqrt(2 * g * (h - top)), top, color: any(), year });
  };
  launch(w / 2, h * 0.36, true);
  const extra = Math.round(4 + power * 6);
  const timers = Array.from({ length: extra }, (_, i) =>
    setTimeout(() => launch(w * (0.1 + 0.8 * Math.random()), h * (0.12 + Math.random() * 0.45)), 120 + i * (1500 / extra)),
  );
  const tap = (e: PointerEvent) => burst(e.clientX, e.clientY, 260);
  window.addEventListener("pointerdown", tap, { passive: true });

  const started = performance.now();
  let last = started;
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    timers.forEach(clearTimeout);
    window.removeEventListener("pointerdown", tap);
    canvas.remove();
  };
  const draw = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    // Fade what is there instead of clearing it, so everything leaves a trail.
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1 - Math.exp(-dt * 13);
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";

    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      s.y += s.vy * dt;
      s.vy += 900 * dt;
      ctx.globalAlpha = 1;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 7);
      if (s.vy > -60 || s.y <= s.top) {
        shells.splice(i, 1);
        if (s.year) spellYear(s.x, s.y);
        else burst(s.x, s.y, 170 + Math.random() * 170);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > p.life) {
        sparks.splice(i, 1);
        continue;
      }
      const left = 1 - p.age / p.life;
      if (p.tx !== undefined && p.age < p.life * 0.72) {
        // Flies to its place in the digits and holds there, glittering.
        const pull = 1 - Math.exp(-dt * 9);
        p.x += (p.tx - p.x) * pull;
        p.y += (p.ty! - p.y) * pull;
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(now / 60 + i);
      } else {
        const drag = Math.exp(-dt * 1.9);
        p.vx *= drag;
        p.vy = p.vy * drag + 190 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.min(1, left * 2.2);
      }
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    if (!sparks.length && !shells.length && now - started > 1900) {
      stop();
      done();
      return;
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return stop;
}
