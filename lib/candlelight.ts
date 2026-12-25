// Lighting a candle by hand (ADR-0018). Someone picks up the burning taper, the
// page falls dark except where its flame shines, and touching the wick lights
// the candle. Its light reaches out across the dark and shows the answer, the
// day's principle; then it spreads until the page is as it was,
// and the taper is back, for anyone who wants to do it again.
//
// A tap, or Enter, does the same: the taper goes to the wick by itself. The
// dark is one canvas over the page that never takes a tap. It is drawn at a
// quarter of the size (it is all soft light) and only exists while it is dark.

type Parts = {
  /** The burning taper: a button, moved by its transform. */
  taper: HTMLButtonElement;
  /** Where the taper's flame is, inside it. */
  tip: Element;
  /** The wick to light. */
  wick: Element;
  /** Flames already burning, which shine too. */
  burning: () => Iterable<Element>;
  onLit: () => void;
  /** The answer the light shows, and what it means. */
  says: readonly [string, string];
};

const DARK = 0.88;
/** How near the flame has to come, in pixels. */
const REACH = 24;
/** A fingertip hides what is under it, so the flame is carried above it. */
const ABOVE_FINGER = 58;

const middle = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

export function candlelight({ taper, tip, wick, burning, onLit, says }: Parts): () => void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let canvas: HTMLCanvasElement | null = null;
  let ink = "";
  let amber = "";
  let frame = 0;
  let dark = 0;
  let wanted = 0;
  let spread = 0; // when the light began to spread, or 0
  let last = 0;
  let lit = false;
  let at = { x: 0, y: 0 };
  let grab: { id: number; dx: number; dy: number; x: number; y: number; moved: boolean } | null = null;
  let walk = 0;
  let carried = false; // this press has moved the taper, lit or not
  let dropClick = false;
  let word: HTMLElement | null = null;
  let later: ReturnType<typeof setTimeout> | undefined;

  const move = (x: number, y: number) => {
    at = { x, y };
    taper.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  };

  function draw(now: number) {
    frame = 0;
    if (!canvas) return;
    const dt = Math.min(50, now - (last || now));
    last = now;
    dark += (wanted - dark) * (1 - Math.exp(-dt / 160));
    const ctx = canvas.getContext("2d")!;
    const box = canvas.getBoundingClientRect();
    const w = (canvas.width = Math.ceil(box.width / 4));
    const h = (canvas.height = Math.ceil(box.height / 4));
    const out = spread ? Math.min(1, (now - spread) / 1700) : 0;
    ctx.globalAlpha = dark * DARK * (1 - ease(Math.max(0, out - 0.45) / 0.55));
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, w, h);

    const pools: [Element, number][] = [...burning()].map((el) => [el, 110]);
    if (lit) pools.push([wick, 120 + ease(out) * Math.hypot(box.width, box.height)]);
    else pools.push([tip, 170]);
    for (const [i, [el, size]] of pools.entries()) {
      const { x, y } = middle(el);
      const r = (size * (1 + 0.035 * Math.sin(now / 90 + i * 2) + 0.025 * Math.sin(now / 47 + i))) / 4;
      const cx = (x - box.left) / 4;
      const cy = (y - box.top) / 4;
      const cut = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      cut.addColorStop(0, "#000");
      cut.addColorStop(0.35, "rgb(0 0 0 / 0.8)");
      cut.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.fillStyle = cut;
      ctx.fillRect(0, 0, w, h);
      // The warmth of it, over what it shows.
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.9);
      glow.addColorStop(0, amber);
      glow.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = dark * 0.42 * (1 - out);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalAlpha = 1;
    if (out >= 1) {
      lift();
      return reset();
    }
    if (!wanted && dark < 0.01) return lift();
    frame = requestAnimationFrame(draw);
  }

  /** It gets dark. */
  function dim() {
    wanted = 1;
    if (still || canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "kw-dark";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    const style = getComputedStyle(canvas);
    ink = style.color;
    amber = style.outlineColor;
    last = 0;
    frame = requestAnimationFrame(draw);
  }
  function lift() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas?.remove();
    word?.remove();
    word = null;
    canvas = null;
    dark = 0;
  }

  /** The taper is back beside the kinara, to be picked up again. */
  function reset() {
    lit = false;
    spread = 0;
    wanted = 0;
    walk = 0;
    move(0, 0);
    taper.removeAttribute("data-used");
  }

  function light() {
    if (lit) return;
    lit = true;
    grab = null;
    taper.removeAttribute("data-held");
    taper.setAttribute("data-used", "");
    cancelAnimationFrame(walk);
    onLit();
    // A moment to see it catch, then the light finds the answer.
    later = setTimeout(still ? reset : answer, 550);
  }

  /** The candle's light reaches across the dark, and the principle is there. */
  function answer() {
    const { x, y } = middle(wick);
    const w = window.innerWidth;
    const el = (word = document.createElement("div"));
    el.className = "kw-word";
    el.setAttribute("aria-hidden", "true"); // the words beside the kinara are read out
    for (const text of says) el.append(Object.assign(document.createElement("span"), { textContent: text }));
    // As big as fits: Umoja has five letters, Kujichagulia twelve.
    el.style.setProperty("--size", `${Math.min(176, (w * 0.88) / (says[0].length * 0.6))}px`);
    document.body.append(el);
    const reach = Math.hypot(w, window.innerHeight);
    el.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 1100, easing: "ease-in", fill: "both" },
    );
    later = setTimeout(() => {
      spread = performance.now();
      el.animate({ opacity: [1, 0] }, { duration: 900, delay: 250, easing: "ease-in", fill: "forwards" });
    }, 2000);
  }

  /** Carries the taper so its flame is at a point on the screen. */
  function carry(x: number, y: number) {
    const t = middle(tip);
    move(at.x + x - t.x, at.y + y - t.y);
    const w = middle(wick);
    if (Math.hypot(w.x - x, w.y - y) < REACH) light();
  }

  /** The taper goes to the wick by itself. */
  function go() {
    if (lit || walk) return;
    dim();
    if (still) return light();
    const from = middle(tip);
    const began = performance.now() + 450;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - began) / 1100));
      const to = middle(wick);
      const k = ease(t);
      carry(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 34);
      if (!lit) walk = requestAnimationFrame(step);
    };
    walk = requestAnimationFrame(step);
  }

  const down = (e: PointerEvent) => {
    carried = false;
    if (lit || walk || e.button) return;
    const t = middle(tip);
    const touch = e.pointerType !== "mouse";
    grab = {
      id: e.pointerId,
      dx: touch ? 0 : t.x - e.clientX,
      dy: touch ? -ABOVE_FINGER : t.y - e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    taper.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    if (!grab.moved) {
      if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5) return;
      grab.moved = carried = true;
      taper.toggleAttribute("data-held", true);
      dim();
    }
    carry(e.clientX + grab.dx, e.clientY + grab.dy);
  };
  const up = (e: PointerEvent) => {
    taper.removeAttribute("data-held");
    if (carried) {
      // A mouse sends a click as it lets go; a finger doesn't, so don't wait for it.
      dropClick = true;
      setTimeout(() => (dropClick = false), 50);
    }
    if (!grab || e.pointerId !== grab.id) return;
    const { moved } = grab;
    grab = null;
    if (!moved || lit) return;
    // Put down before it reached the wick: it goes back, and day returns.
    move(0, 0);
    wanted = 0;
  };
  const click = () => {
    if (!dropClick) go();
  };

  taper.addEventListener("pointerdown", down);
  taper.addEventListener("pointermove", drag);
  taper.addEventListener("pointerup", up);
  taper.addEventListener("pointercancel", up);
  taper.addEventListener("click", click);
  return () => {
    taper.removeEventListener("pointerdown", down);
    taper.removeEventListener("pointermove", drag);
    taper.removeEventListener("pointerup", up);
    taper.removeEventListener("pointercancel", up);
    taper.removeEventListener("click", click);
    cancelAnimationFrame(walk);
    clearTimeout(later);
    lift();
  };
}
