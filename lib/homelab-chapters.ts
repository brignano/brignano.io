// The homelab's story on /projects/homelab, oldest first. The page's slider,
// words, 3D model, room names and share card all read this file.
//
// To add a chapter, add one entry at the end of CHAPTERS. Only date, title,
// text and call are needed. A new kind of room also needs an entry in ROOMS
// and a drawing in lib/homelab-scene.ts.
//
// Public page: take dates and facts from the homelab's setup log, and leave
// out hostnames, addresses, ports, remote access, the network, locks, cameras,
// and how anything is copied or backed up (ADR-0012, ADR-0015).

export const ROOM_IDS = [
  "health",
  "desktop",
  "ai",
  "movies",
  "house",
  "photos",
  "workshop",
] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** What the model can put a name on: the rooms, and the drive beside the box. */
export const NAMED = [...ROOM_IDS, "drive"] as const;
export type Named = (typeof NAMED)[number];

export const ROOMS: Record<RoomId, { name: string; about: string }> = {
  health: {
    name: "Health checks",
    about: "Watches everything else and messages me when something stops.",
  },
  desktop: {
    name: "Spare desktop",
    about: "A Linux desktop that sleeps until I need it.",
  },
  ai: {
    name: "AI model",
    about: "A small AI model that ran in the box.",
  },
  movies: { name: "Movies", about: "My own movies and shows." },
  house: { name: "Smart home", about: "A few things around the apartment." },
  photos: {
    name: "Photos",
    about:
      "Sift, a page I built to go through videos and find duplicate photos.",
  },
  workshop: {
    name: "Workshop",
    about: "Tests my other projects and draws a map of them every night.",
  },
};

interface Words {
  title: string;
  text: string;
  /** What I decided, and why, in a sentence or two. */
  call?: string;
}

export interface Chapter extends Words {
  /** The day it happened, as YYYY-MM-DD. */
  date: string;
  /** Rooms that move in or out. */
  add?: RoomId[];
  remove?: RoomId[];
  /** What the model goes in close on: a room, or one side of the box. */
  focus?: RoomId | "left" | "right";
  /** "drive" stays from then on; "phone" and "parcel" are for this chapter. */
  show?: "drive" | "phone" | "parcel";
  /** The power goes out. These rooms stay dark when it comes back, which is
   *  the chapter's second half, behind its own button. */
  outage?: { dark: RoomId[]; button: string; after: Words };
}

export const CHAPTERS: Chapter[] = [
  {
    date: "2026-06-07",
    title: "It starts as an empty box",
    text: "I wiped a small PC and made it my own server. By the end of the weekend it watched its own health, had a spare Linux desktop and ran a small AI model.",
    call: "There’s only 16 GB of memory, so I had every part share it instead of reserving a slice each.",
    add: ["health", "desktop", "ai"],
    focus: "right",
  },
  {
    date: "2026-08-23",
    title: "It goes down and nothing tells me",
    text: "All my alerts ran inside the box. When it went offline, they went with it.",
    call: "A service outside now expects to hear from the box every five minutes. If it goes quiet, I get a message.",
    show: "phone",
  },
  {
    date: "2026-10-11",
    title: "Movies and the smart home move in",
    text: "One October weekend it stopped being only a place to tinker and started doing things around the apartment.",
    call: "Big files got their own drive beside the box. The graphics chip already inside does the video work.",
    add: ["movies", "house"],
    show: "drive",
    focus: "left",
  },
  {
    date: "2026-10-31",
    title: "I build a room myself",
    text: "Finding videos one by one in the Photos app was slow, so I built a page for it. It’s now called Sift, and it finds duplicate photos too.",
    call: "I built it so it couldn’t delete anything itself. That stayed my tap.",
    add: ["photos"],
    focus: "photos",
  },
  {
    date: "2026-11-08",
    title: "It learns to update itself",
    text: "In September I’d found the box running three weeks behind my own code, and nothing had said so.",
    call: "Now a change I approve goes live in about 10 minutes, and the box checks that each part is still healthy.",
    show: "parcel",
  },
  {
    date: "2026-11-12",
    title: "The power goes out",
    text: "It’s 12:25 AM and everything stops. August’s fix does its job: the box goes quiet, and I get a message.",
    outage: {
      dark: ["movies", "photos"],
      button: "Power on",
      after: {
        title: "Two rooms stay dark",
        text: "Movies and photos keep their files on the drive beside the box, and it wakes up slower. They looked too early, found nothing and gave up.",
        call: "The box now waits for the drive before it starts anything.",
      },
    },
  },
  {
    date: "2026-11-23",
    title: "I take something out",
    text: "The AI model from the first weekend sat in memory all day, and I’d stopped using it. So it went.",
    call: "Anything I stop using gives its space back.",
    remove: ["ai"],
  },
  {
    date: "2026-12-13",
    title: "It starts working for my other projects",
    text: "In November it began testing some of my other projects when I change them. Now it also draws a map every night of how they all fit together.",
    call: "The box is on all day anyway, so I don’t need to rent another computer for this.",
    add: ["workshop"],
    focus: "workshop",
  },
];

/** What is in the box once each chapter has happened. */
export const IN_THE_BOX = CHAPTERS.reduce<
  { rooms: RoomId[]; drive: boolean }[]
>((all, c) => {
  const before = all.at(-1) ?? { rooms: [], drive: false };
  all.push({
    rooms: [
      ...before.rooms.filter((r) => !c.remove?.includes(r)),
      ...(c.add ?? []),
    ],
    drive: before.drive || c.show === "drive",
  });
  return all;
}, []);

export const TODAY = IN_THE_BOX[IN_THE_BOX.length - 1].rooms;

/** The chapter where a room last moved in. */
export const arrivalOf = (room: RoomId) =>
  CHAPTERS.findLastIndex((c) => c.add?.includes(room));

export const chapterDay = (
  { date }: Chapter,
  options: Intl.DateTimeFormatOptions
) => new Date(`${date}T12:00`).toLocaleDateString("en-US", options);
