// Every card after the first, in one file that loads when someone reaches for
// the deck, so the page itself stays as light as it was.
import type { ComponentType } from "react";
import type { SideProjectSlug } from "@/lib/side-projects";
import Breakeven from "./breakeven";
import Card from "./card";
import Driftwood from "./driftwood";
import type { SceneProps } from "./frame";
import Guidebook from "./guidebook";
import HostStats from "./hoststats";

const rest: Record<Exclude<SideProjectSlug, "traffic">, ComponentType<SceneProps>> = {
  driftwood: Driftwood,
  guidebook: Guidebook,
  breakeven: Breakeven,
  hoststats: HostStats,
  card: Card,
};
export default rest;
