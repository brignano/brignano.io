// What the home page's two moving pictures share (lib/road-map.ts, lib/mountain.ts):
// a canvas that fits its box, takes its colours from the design tokens, follows
// the theme, and only draws while it is on screen and not paused.

const TONES = ["ink", "ink-soft", "slate", "danger", "attention", "mark", "bg"] as const;
export type Tones = Record<(typeof TONES)[number], string>;

export type Frame = {
  c: CanvasRenderingContext2D;
  w: number;
  h: number;
  tone: Tones;
  /** Seconds since the picture started, and seconds of motion (stops on pause). */
  t: number;
  clock: number;
  /** Reduced motion: draw one finished still. */
  calm: boolean;
};

export type Picture = {
  redraw: () => void;
  setPaused: (paused: boolean) => void;
  stop: () => void;
};

export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const mix = (a: number, b: number, e: number) => a + (b - a) * e;
/** The same "random" numbers every time, so a picture never reshuffles. */
export const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function startPicture(
  canvas: HTMLCanvasElement,
  draw: (f: Frame) => void,
  {
    step,
    startAt = 0,
    intro = 0,
  }: {
    /** Called before each moving frame with the seconds since the last one. */
    step?: (dt: number, t: number) => void;
    /** How much of the picture has to be on screen before it starts. */
    startAt?: number;
    /** Seconds of opening motion that play even when paused. */
    intro?: number;
  } = {}
): Picture {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const c = canvas.getContext("2d")!;
  let tone: Tones | null = null;
  let t = calm ? 99 : 0;
  let clock = 20;
  let paused = false;
  let seen = false;
  let started = calm;
  let raf = 0;
  let last = 0;

  const readTones = () => {
    const was = canvas.style.color;
    const out = {} as Tones;
    for (const name of TONES) {
      canvas.style.color = `var(--${name})`;
      out[name] = getComputedStyle(canvas).color;
    }
    canvas.style.color = was;
    return out;
  };

  const redraw = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const r = window.devicePixelRatio > 1 ? 2 : 1;
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) {
      canvas.width = Math.round(w * r);
      canvas.height = Math.round(h * r);
    }
    c.setTransform(r, 0, 0, r, 0, 0);
    c.clearRect(0, 0, w, h);
    c.globalAlpha = 1;
    draw({ c, w, h, tone: (tone ??= readTones()), t, clock, calm });
  };

  const moving = () => seen && started && !calm && (!paused || t < intro);
  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    if (!paused) {
      clock += dt;
      step?.(dt, t);
    }
    redraw();
    wake();
  };
  const wake = () => {
    if (!moving()) last = 0;
    else if (!raf) raf = requestAnimationFrame(tick);
  };

  const onScreen = new IntersectionObserver(
    (entries) => {
      const e = entries[entries.length - 1];
      seen = e.isIntersecting;
      started ||= seen && e.intersectionRatio >= startAt;
      wake();
    },
    { threshold: [0, startAt] }
  );
  onScreen.observe(canvas);
  const size = new ResizeObserver(redraw);
  size.observe(canvas);
  const theme = new MutationObserver(() => {
    tone = null;
    redraw();
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  return {
    redraw,
    setPaused(p) {
      paused = p;
      wake();
    },
    stop() {
      cancelAnimationFrame(raf);
      onScreen.disconnect();
      size.disconnect();
      theme.disconnect();
    },
  };
}
