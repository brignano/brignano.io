// Kwanzaa's facts, from officialkwanzaawebsite.org ("The Celebration" and "The
// Symbols"): the black candle is the first principle and stands in the middle;
// the red ones (days 2, 4, 6) stand on its left and the green ones (days 3, 5,
// 7) on its right. One more is lit each day, from Dec 26 to Jan 1. The same
// site asks that Kwanzaa's symbols aren't mixed with another holiday's, so it
// is never drawn together with New Year's: on Dec 31 and Jan 1, which are both,
// a visitor sees one or the other (lib/holidays.ts).

export const PRINCIPLES = [
  ["Umoja", "Unity"],
  ["Kujichagulia", "Self-determination"],
  ["Ujima", "Collective work and responsibility"],
  ["Ujamaa", "Cooperative economics"],
  ["Nia", "Purpose"],
  ["Kuumba", "Creativity"],
  ["Imani", "Faith"],
] as const;

/**
 * Where each day's candle stands, left to right from 0. The black is lit first,
 * then red and green in turn, working inward (Wikipedia, "Kinara").
 */
export const KINARA_ORDER = [3, 0, 6, 1, 5, 2, 4];

/** Which day of Kwanzaa (1-7) it is, `day` days into its window. */
export const kwanzaaDay = (day: number) => Math.min(7, Math.max(1, Math.floor(day) + 1));
