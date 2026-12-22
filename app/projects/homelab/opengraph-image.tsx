import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ROOMS, TODAY } from "@/lib/homelab-chapters";
import { ogImageMetadata } from "@/lib/og-version";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og-card";

// /projects/homelab share card: the box today, from a still of the model in the
// dark theme (scripts/homelab-stills.mjs takes it).
export const dynamic = "force-static";
export const alt = "A 3D model of a mini PC with its lid off, showing six small rooms";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// Versioned URL per deploy (lib/og-version.ts).
export const generateImageMetadata = () =>
  ogImageMetadata({ alt, size, contentType });

export default async function Image() {
  const still = await readFile(join(process.cwd(), "assets/homelab-today.png"));
  return ogCard({
    path: "/projects/homelab",
    eyebrow: "Homelab",
    title: "How my homelab grew",
    subtitle: TODAY.map((r) => ROOMS[r].name).join(" · "),
    aside: (
      <img
        src={`data:image/png;base64,${still.toString("base64")}`}
        width={500}
        height={375}
        alt=""
      />
    ),
  });
}
