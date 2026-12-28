// The six roads a visitor can tap on the home page map, each with its most
// overloaded stretch. Copied from traffic.brignano.io (brignano/traffic) on
// 2026-12-27, along with lib/road-map-data.json and lib/road-map-outline.json. They are
// Anthony's estimates, not measured speeds, so the map says so. When Traffic's
// numbers change, update all three by hand.

/** The part of the drawing the map shows, in the units of road-map-data.json. */
export const MAP_VIEW = { x: -6, y: 42, w: 400, h: 228 };

export type Road = {
  id: string;
  /** What a screen reader hears for the sign. */
  label: string;
  stretch: string;
  fact: string;
  /** The stretch's address on the Traffic site. */
  hash: string;
  sign: [number, number];
  worst: [number, number];
};

const packed = (hours: number) => `Enough cars to fill it for ${hours} hours a day.`;
const over = (percent: number) => `Rush hour brings ${percent}% more cars than fit.`;

export const ROADS: Road[] = [
  { id: "95", label: "Route 95", stretch: "I-95, Greenwich to Stamford", fact: packed(12), hash: "road-95-0", sign: [282.7, 204.1], worst: [39.3, 259.6] },
  { id: "84", label: "Route 84", stretch: "I-84, Hartford to East Hartford", fact: packed(13), hash: "road-84-618", sign: [84, 163], worst: [212.4, 77.8] },
  { id: "91", label: "Route 91", stretch: "I-91, Windsor", fact: over(25), hash: "road-91-440", sign: [204, 120], worst: [212.4, 54.4] },
  { id: "15", label: "Route 15, the Merritt and Wilbur Cross Parkway", stretch: "Wilbur Cross, Orange to Meriden", fact: packed(12), hash: "road-15-429", sign: [98, 218], worst: [172.9, 170.9] },
  { id: "8", label: "Route 8", stretch: "Route 8, Shelton to Derby", fact: over(7), hash: "road-8-124", sign: [136, 100], worst: [134.3, 188.7] },
  { id: "2", label: "Route 2", stretch: "Route 2, East Hartford", fact: over(7), hash: "road-2-17", sign: [262, 122], worst: [216.9, 84.2] },
];
