// Breakeven's card on the home page (components/deck/breakeven.tsx): a hundred dots for a hundred hands, one block for hitting
// and one for standing. The filled ones are the hands you win.
import { ease, mix, startPicture } from "@/lib/picture";

export type Hand = { me: string[]; up: string; say: string; hit: number; stand: number };
// Hands won in 100, from `wins()` in brignano/breakeven's site/table/blackjack.mjs,
// playing on well after the move. Its rules change? Update these by hand.
export const HANDS: Hand[] = [
  { me: ["Ac", "6s"], up: "7c", say: "Ace and 6 against a 7.", hit: 44, stand: 26 },
  { me: ["10s", "3c"], up: "6s", say: "13 against a 6.", hit: 36, stand: 42 },
  { me: ["Ac", "7s"], up: "9c", say: "Ace and 7 against a 9.", hit: 39, stand: 35 },
];
const PITCH = 8.4;
export const BLOCKS = [218, 314];
const BLOCK_TOP = 14;

export function startOdds(canvas: HTMLCanvasElement) {
  let hand: Hand | null = null;
  let since = 0;
  const picture = startPicture(
    canvas,
    ({ c, w, tone, calm }) => {
      const k = w / 400;
      const size = (w > 500 ? 5 : 4.6) / 2;
      for (let i = 0; i < 200; i++) {
        const block = i < 100 ? 0 : 1;
        const n = i % 100;
        const wins = !!hand && n < (block ? hand.stand : hand.hit);
        // The hands you win fill up from the bottom, one after another.
        const e = wins ? (calm ? 1 : ease((since - n * 0.02) / 0.16)) : 0;
        const x = BLOCKS[block] + (n % 10) * PITCH;
        const y = BLOCK_TOP + (9 - Math.floor(n / 10)) * PITCH;
        c.globalAlpha = mix(0.18, 1, e);
        c.fillStyle = tone.ink;
        c.beginPath();
        c.arc(x * k, y * k, size * (1 + 0.5 * Math.sin(e * Math.PI)), 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    },
    { step: (dt) => (since += dt), intro: 99999 }
  );
  return {
    ...picture,
    show(next: Hand | null) {
      hand = next;
      since = 0;
      picture.redraw();
    },
  };
}
