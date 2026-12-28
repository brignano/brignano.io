/** Every picture on the cards is drawn on a 400 by 228 sheet. This turns a spot
 *  on it into CSS, so words and buttons sit exactly on the drawing. */
export const SHEET = { w: 400, h: 228 };

export const place = (x: number, y: number) => ({
  left: `${(x / SHEET.w) * 100}%`,
  top: `${(y / SHEET.h) * 100}%`,
});
