// What /projects/homelab says and which rooms it has. The 3D scene
// (lib/homelab-scene.ts), the page and its share card all read this list.
//
// Public page: only what the homelab is used for. Never hostnames, addresses,
// ports, remote access, the network, locks, cameras, or how anything is
// copied or backed up (ADR-0012).

export const ROOM_IDS = [
  "movies",
  "desktop",
  "health",
  "house",
  "photos",
  "workshop",
] as const;
export type RoomId = (typeof ROOM_IDS)[number];
/** The box shut, the box open, or one room up close. */
export type HomelabView = "closed" | "all" | RoomId;

export const BOX = {
  title: "The little box at home",
  text: "It’s one mini PC that stays on. I use it for movies, photos and my own projects. The mug is there for size.",
};

export const OPEN_BOX = {
  title: "Some of what it does",
  text: "These are the main things, not everything. Tap a room to look closer, or drag to turn the box.",
};

export interface Room {
  name: string;
  title: string;
  text: string;
  /** What it runs on, plus an honest note where something is a sample. */
  uses: string;
  /** The button that tries it, then the one that undoes it. */
  actions: [string, string];
}

export const ROOMS: Record<RoomId, Room> = {
  movies: {
    name: "Movies",
    title: "It plays my movies",
    text: "My own movies and shows, streamed to the TV. A small Netflix that lives at home.",
    uses: "Uses Jellyfin.",
    actions: ["Press play", "Stop"],
  },
  desktop: {
    name: "Spare desktop",
    title: "It keeps a spare desktop",
    text: "A Linux desktop I open in the browser to practice security. It sleeps until I need it.",
    uses: "Uses Kali Linux.",
    actions: ["Wake it up", "Let it sleep"],
  },
  health: {
    name: "Health checks",
    title: "It keeps an eye on itself",
    text: "It checks its own apps and messages me when one stops.",
    uses: "Uses Prometheus and Grafana. The chart here is made up.",
    actions: ["Break something", "Fix it"],
  },
  house: {
    name: "Smart home",
    title: "It does a little smart home",
    text: "It ties the lights and Alexa together. This is the part I use least.",
    uses: "Uses Home Assistant.",
    actions: ["Turn the lamp on", "Turn the lamp off"],
  },
  photos: {
    name: "Photos",
    title: "It helps me sort photos",
    text: "I built a page for going through home videos and spotting duplicate photos.",
    uses: "Uses Sift, which I built.",
    actions: ["Sort the pile", "Mix them up"],
  },
  workshop: {
    name: "Workshop",
    title: "It helps with my projects",
    text: "It tests some of them when I change the code, and redraws a map of them every night.",
    uses: "Uses GitHub Actions and my own Driftwood.",
    actions: ["Draw the map", "Clear the map"],
  },
};
