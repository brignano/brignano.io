// Every share card's URL carries the deploy it was built in:
// /opengraph-image/<sha> instead of a fixed /opengraph-image.
//
// WHY. Chat apps and LinkedIn cache by image URL. Next's own `?<hash>` only
// covers the card file's source, so a copy change in lib/constants.ts, the
// resume or a note produced a NEW picture at the SAME URL and scrapers kept the
// old one for weeks. With the deploy in the path, each deploy publishes a new
// address for every card, so whenever a platform re-reads a page it can only
// get the card built from the current UI.
//
// Platforms still decide when to re-read the page itself. LinkedIn: paste the
// URL into https://www.linkedin.com/post-inspector/ to force it.
export const OG_VERSION = (process.env.VERCEL_GIT_COMMIT_SHA ?? "dev").slice(0, 8);

/** For `generateImageMetadata` in each opengraph-image.tsx / twitter-image.tsx. */
export function ogImageMetadata(meta: {
  alt: string;
  size: { width: number; height: number };
  contentType: string;
}) {
  return [{ id: OG_VERSION, ...meta }];
}
