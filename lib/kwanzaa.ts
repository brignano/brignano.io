// Kwanzaa's facts. Candles, from officialkwanzaawebsite.org ("The Celebration"):
// the black one is the first principle and stands in the middle; the red ones
// (days 2, 4, 6) stand on its left and the green ones (days 3, 5, 7) on its
// right. The greeting, from dictionary.com and the Government of Canada's
// language portal: people ask "Habari gani?" ("What is the news?") and the
// answer is that day's principle.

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
