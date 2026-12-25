// Dropping the ball by hand (ADR-0018). Grab it and it follows your hand down
// its pole, which reaches to the bottom of the screen while you hold it; night
// falls and the count runs down with it. Let go anywhere and it drops, as hard
// as you threw it, and sets off the fireworks where it lands. A tap, or Enter,
// just lets it go. Then it climbs back, ready to be dropped again.

import { fireworks } from "@/lib/fireworks";

type Parts = {
  /** Holds the ball, and gets `--y`, `--fall` and `--night` while it moves. */
  root: HTMLElement;
  ball: HTMLButtonElement;
  /** The number that travels beside the ball. */
  count: HTMLElement;
  year: string;
  /** How far down its short pole the ball rests, in pixels. */
  rest: () => number;
  onLand: () => void;
  onBack: () => void;
};

const GRAVITY = 4600;

export function ballDrop({ root, ball, count, year, rest, onLand, onBack }: Parts) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let state: "resting" | "held" | "falling" | "landed" | "rising" = "resting";
  let y = 0;
  let v = 0;
  let floor = 0;
  let frame = 0;
  let last = 0;
  let hits = 0;
  let rose = 0;
  let from = 0;
  let grab: { id: number; dy: number; y: number; t: number } | null = null;
  let stopShow: (() => void) | undefined;
  let night: HTMLElement | null = null;
  let later: ReturnType<typeof setTimeout> | undefined;

  const show = () => {
    root.style.setProperty("--y", `${y.toFixed(1)}px`);
    const down = Math.min(1, Math.max(0, (y - rest()) / Math.max(1, floor - rest())));
    if (night && state !== "rising") night.style.opacity = String(Math.min(1, down * 1.15));
    count.textContent = String(Math.ceil((1 - down) * 10));
  };

  function begin() {
    if (state !== "resting") return false;
    const box = ball.getBoundingClientRect();
    y = rest();
    floor = Math.max(y + 40, y + window.innerHeight - box.bottom - 10);
    root.style.setProperty("--fall", `${floor + box.height}px`);
    root.setAttribute("data-dropping", "");
    night = document.createElement("div");
    night.className = "ny-night";
    night.setAttribute("aria-hidden", "true");
    root.prepend(night);
    hits = 0;
    v = 0;
    show();
    return true;
  }

  function finish() {
    root.removeAttribute("data-dropping");
    root.style.removeProperty("--y");
    night?.remove();
    night = null;
    state = "resting";
  }

  function land(speed: number) {
    onLand();
    root.setAttribute("data-lit", "");
    const box = ball.getBoundingClientRect();
    stopShow = fireworks(root, { x: box.left + box.width / 2, y: box.top + box.height / 2 }, Math.min(1, Math.max(0, (speed - 1500) / 3500)), year, () => {
      stopShow = undefined;
      root.removeAttribute("data-lit");
      state = "rising";
      from = y;
      rose = performance.now();
      frame = requestAnimationFrame(tick);
    });
  }

  function tick(now: number) {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    if (state === "falling") {
      v += GRAVITY * dt;
      y += v * dt;
      if (y >= floor) {
        y = floor;
        if (hits++ === 0) land(v);
        v *= -0.32;
        if (Math.abs(v) < 160) state = "landed";
      }
      show();
    } else if (state === "rising") {
      const t = Math.min(1, (now - rose) / 700);
      const k = 1 - (1 - t) ** 3;
      y = from + (rest() - from) * k;
      if (night) night.style.opacity = String(1 - k);
      show();
      if (t === 1) {
        finish();
        onBack();
        return;
      }
    } else return;
    frame = requestAnimationFrame(tick);
  }

  function letGo() {
    state = "falling";
    last = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }

  const down = (e: PointerEvent) => {
    if (e.button || still || !begin()) return;
    state = "held";
    grab = { id: e.pointerId, dy: y - e.clientY, y, t: e.timeStamp };
    ball.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    const to = Math.min(floor, Math.max(0, e.clientY + grab.dy));
    const dt = Math.max(1, e.timeStamp - grab.t) / 1000;
    v = v * 0.5 + ((to - grab.y) / dt) * 0.5;
    grab.y = y = to;
    grab.t = e.timeStamp;
    show();
  };
  const up = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    // Held still for a moment before letting go: it was not thrown.
    if (e.timeStamp - grab.t > 80) v = 0;
    v = Math.min(5000, Math.max(0, v));
    grab = null;
    letGo();
  };
  // Enter and Space arrive as a click with no pointer behind it.
  const click = (e: MouseEvent) => {
    if (still) {
      if (later) return;
      onLand();
      root.setAttribute("data-lit", "");
      later = setTimeout(() => {
        later = undefined;
        root.removeAttribute("data-lit");
        onBack();
      }, 5000);
    } else if (e.detail === 0 && begin()) letGo();
  };

  ball.addEventListener("pointerdown", down);
  ball.addEventListener("pointermove", drag);
  ball.addEventListener("pointerup", up);
  ball.addEventListener("pointercancel", up);
  ball.addEventListener("click", click);
  return {
    /** Midnight itself: the show, from wherever the ball is. */
    midnight() {
      if (still || state !== "resting") return;
      begin();
      y = rest();
      show();
      if (night) night.style.opacity = "1";
      state = "landed";
      floor = y;
      land(5000);
    },
    stop() {
      ball.removeEventListener("pointerdown", down);
      ball.removeEventListener("pointermove", drag);
      ball.removeEventListener("pointerup", up);
      ball.removeEventListener("pointercancel", up);
      ball.removeEventListener("click", click);
      cancelAnimationFrame(frame);
      clearTimeout(later);
      stopShow?.();
      if (state !== "resting") finish();
    },
  };
}
