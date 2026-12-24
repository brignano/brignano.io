import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GitHubIcon, LinkedinIcon, EmailIcon } from "./social-icons";

export interface SocialLink {
  name: string;
  href: string;
  icon: ReactNode;
}

// Brand impression > keyword density in the title; keywords live in the
// description (TSD §5.7). The site does NOT reliably rank first for the name:
// a 2026-12-20 check found LinkedIn, X, ZoomInfo and GitHub ahead of it
// (brignano.io#429), so name-search signals live in the Person/WebSite
// JSON-LD in app/layout.tsx and the description below leads with the name.
// Exported so the generated social card (app/opengraph-image.tsx) renders the
// same name + tagline as the site — single source of truth, no drift.
export const SITE_NAME = "Anthony Brignano";
export const SITE_TAGLINE = "I build the platforms thousands of engineers ship on";
// The hero eyebrow. Lives here for the same reason the tagline does: the social
// card reproduces the landing-page fold, and the two drifted apart last time
// this string only existed inside app/page.tsx.
export const SITE_ROLE = "Principal Software Engineer · The Hartford";
// The lead line of /projects and /notes. Here rather than inline in the pages
// because each page's share card (opengraph-image.tsx) draws the same line.
export const PROJECTS_LEAD = "Things I build on my own time.";
export const NOTES_LEAD =
  "Case studies from my job building a developer platform, and posts about what I build on the side.";
export const CODING_HEADING = "Time in the editor";

// Shown under the name in the hero's photo card, and on the home share card.
export const SITE_LOCATION = "Connecticut";
const SITE_TITLE = "Anthony Brignano — I build platforms engineers ship on";
// Meta description: kept ~155 chars so Google doesn't truncate (it trims
// around 150–160 in results).
const SITE_DESCRIPTION =
  "Anthony Brignano builds internal developer platforms for 4,000+ engineers: CI/CD, DevOps intelligence and AI-native tooling for faster, safer delivery.";
// Social previews show fewer characters than search results (~125 before they
// truncate on mobile), so the OG/Twitter description is a tighter variant.
const SITE_OG_DESCRIPTION =
  "Developer platforms for 4,000+ engineers — CI/CD, DevOps intelligence, and AI-native tooling for faster, safer delivery.";

export const siteMetadata: Metadata = {
  metadataBase: new URL("https://brignano.io"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    // The bare ab logo from @brignano/design (logo/favicon.svg): no tile, a
    // transparent ground, dark on a light tab bar and light on a dark one.
    // vercel.json caches it as immutable, so a new mark takes a new file name.
    // The tile (icon-ab.svg) stays for the manifest's home-screen icon.
    icon: [{ url: "/favicon-ab.svg", type: "image/svg+xml" }],
    // Apple surfaces (share sheet, iMessage previews, home-screen bookmarks)
    // ignore SVG favicons and want a PNG apple-touch-icon.
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.json",
  // The social card image (og:image / twitter:image) is supplied by the
  // app/opengraph-image.tsx + app/twitter-image.tsx file conventions, which
  // emit an absolute-URL PNG (via metadataBase). Don't set `images` here or
  // Next would ship a second, conflicting og:image tag.
  openGraph: {
    title: SITE_TITLE,
    description: SITE_OG_DESCRIPTION,
    url: "https://brignano.io",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_OG_DESCRIPTION,
  },
  alternates: {
    canonical: "https://brignano.io",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// Profiles that are his, for the Person schema's `sameAs` (app/layout.tsx).
// A superset of the visible icons in socialLinks: adding one here changes no
// UI. Canonical URLs (no www) so they match what search engines index.
export const sameAsProfiles = [
  "https://www.linkedin.com/in/brignano",
  "https://github.com/brignano",
  "https://www.npmjs.com/~brignano",
  "https://x.com/brignano_",
];

export const socialLinks: SocialLink[] = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/brignano",
    icon: LinkedinIcon,
  },
  {
    name: "GitHub",
    href: "https://www.github.com/brignano",
    icon: GitHubIcon,
  },
  {
    name: "Email",
    href: "mailto:hi@brignano.io",
    icon: EmailIcon,
  },
  /*
  {
    name: "Instagram",
    href: "https://instagram.com/_brignano",
    icon: (
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="0"
        viewBox="0 0 24 24"
        className="flex-shrink-0 h-5 w-5 text-slate group-hover:text-ink duration-300"
        aria-hidden="true"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M11.999 7.377a4.623 4.623 0 1 0 0 9.248 4.623 4.623 0 0 0 0-9.248zm0 7.627a3.004 3.004 0 1 1 0-6.008 3.004 3.004 0 0 1 0 6.008z"></path>
        <circle cx="16.806" cy="7.207" r="1.078"></circle>
        <path d="M20.533 6.111A4.605 4.605 0 0 0 17.9 3.479a6.606 6.606 0 0 0-2.186-.42c-.963-.042-1.268-.054-3.71-.054s-2.755 0-3.71.054a6.554 6.554 0 0 0-2.184.42 4.6 4.6 0 0 0-2.633 2.632 6.585 6.585 0 0 0-.419 2.186c-.043.962-.056 1.267-.056 3.71 0 2.442 0 2.753.056 3.71.015.748.156 1.486.419 2.187a4.61 4.61 0 0 0 2.634 2.632 6.584 6.584 0 0 0 2.185.45c.963.042 1.268.055 3.71.055s2.755 0 3.71-.055a6.615 6.615 0 0 0 2.186-.419 4.613 4.613 0 0 0 2.633-2.633c.263-.7.404-1.438.419-2.186.043-.962.056-1.267.056-3.71s0-2.753-.056-3.71a6.581 6.581 0 0 0-.421-2.217zm-1.218 9.532a5.043 5.043 0 0 1-.311 1.688 2.987 2.987 0 0 1-1.712 1.711 4.985 4.985 0 0 1-1.67.311c-.95.044-1.218.055-3.654.055-2.438 0-2.687 0-3.655-.055a4.96 4.96 0 0 1-1.669-.311 2.985 2.985 0 0 1-1.719-1.711 5.08 5.08 0 0 1-.311-1.669c-.043-.95-.053-1.218-.053-3.654 0-2.437 0-2.686.053-3.655a5.038 5.038 0 0 1 .311-1.687c.305-.789.93-1.41 1.719-1.712a5.01 5.01 0 0 1 1.669-.311c.951-.043 1.218-.055 3.655-.055s2.687 0 3.654.055a4.96 4.96 0 0 1 1.67.311 2.991 2.991 0 0 1 1.712 1.712 5.08 5.08 0 0 1 .311 1.669c.043.951.054 1.218.054 3.655 0 2.436 0 2.698-.043 3.654h-.011z"></path>
      </svg>
    ),
  },
  {
    name: "Stack Overflow",
    href: "https://stackoverflow.com/users/5574831/anthony",
    icon: (
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="0"
        viewBox="0 0 24 24"
        className="flex-shrink-0 h-5 w-5 text-slate group-hover:text-ink duration-300"
        aria-hidden="true"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M17.24 19.399v-4.804h1.6V21H4.381v-6.405h1.598v4.804H17.24zM7.582 17.8h8.055v-1.604H7.582V17.8zm.195-3.64 7.859 1.641.34-1.552-7.861-1.642-.338 1.553zm1.018-3.794 7.281 3.398.678-1.463-7.281-3.399-.678 1.454v.01zm2.037-3.589 6.166 5.142 1.018-1.216-6.162-5.14-1.016 1.213-.006.001zm3.982-3.778-1.311.969 4.803 6.454 1.313-.971-4.807-6.452h.002z"></path>
      </svg>
    ),
  },
  {
    name: "Hack The Box",
    href: "https://app.hackthebox.com/profile/1336058",
    icon: (
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="0"
        viewBox="0 0 24 24"
        className="h-5 w-5 text-slate group-hover:text-ink duration-300"
        aria-hidden="true"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M11.9958 0.000802989C11.9768 0.000985126 11.9578 0.00165201 11.9388 0.00280299C11.8583 0.00874818 11.779 0.0254986 11.703 0.052603C11.6454 0.073294 11.5901 0.0997622 11.5378 0.131603L1.93561 5.675C1.80048 5.75304 1.68828 5.86527 1.61027 6.00042C1.53226 6.13556 1.4912 6.28886 1.49121 6.4449C1.49121 6.4509 1.49161 6.4577 1.49181 6.4641C1.49161 6.4711 1.49181 6.4781 1.49181 6.4853V17.556C1.49178 17.7168 1.53538 17.8747 1.61798 18.0127C1.70057 18.1507 1.81905 18.2637 1.96081 18.3397L11.5591 23.8813C11.5771 23.8915 11.5951 23.901 11.6131 23.91V23.912C11.6401 23.9251 11.6679 23.9367 11.6961 23.9468C11.6961 23.9478 11.7061 23.9498 11.7081 23.9508C11.7361 23.9608 11.7641 23.9685 11.7931 23.9753C11.8031 23.9763 11.8041 23.9783 11.8091 23.9793C11.8371 23.9853 11.8661 23.9905 11.8951 23.9939C11.8951 23.9944 11.9051 23.9948 11.9091 23.9949C11.9391 23.9979 11.9701 23.9999 12.0001 23.9999C12.0301 23.9999 12.0611 23.9979 12.0911 23.9949C12.0911 23.9944 12.1011 23.994 12.1051 23.9939C12.1341 23.9909 12.1628 23.986 12.1911 23.9793C12.2011 23.9783 12.2021 23.9773 12.2071 23.9753C12.2358 23.9685 12.2642 23.9603 12.2921 23.9508C12.2921 23.9498 12.3021 23.9478 12.3041 23.9468C12.3324 23.9367 12.3601 23.9251 12.3871 23.9121V23.9101C12.4054 23.901 12.4234 23.8915 12.4411 23.8814L22.0397 18.3398C22.1814 18.2638 22.2999 18.1508 22.3825 18.0128C22.4651 17.8748 22.5087 17.7169 22.5086 17.5561V6.4786C22.5086 6.4696 22.508 6.4614 22.5078 6.4528H22.5081V6.4448C22.5081 6.31637 22.4802 6.18948 22.4264 6.07286C22.3725 5.95625 22.2941 5.85268 22.1964 5.7693C22.1864 5.7613 22.1774 5.7531 22.1674 5.7452C22.1674 5.7432 22.1574 5.7402 22.1574 5.7382C22.1233 5.71217 22.0874 5.68861 22.05 5.6677L12.4532 0.126703C12.313 0.0424783 12.1522 -0.0013357 11.9886 0.000102989L11.9958 0.000802989ZM12.0058 2.2531C12.0778 2.2531 12.1501 2.2718 12.2148 2.3091L18.7514 6.0831C19.0303 6.2441 19.0303 6.6464 18.7514 6.8074L12.2147 10.5814C12.1511 10.6181 12.079 10.6374 12.0056 10.6374C11.9322 10.6374 11.8601 10.6181 11.7965 10.5814L5.25991 6.8074C4.98111 6.6465 4.98101 6.2441 5.25991 6.0831L11.7967 2.3091C11.8603 2.27247 11.9323 2.25316 12.0057 2.2531H12.0058ZM3.92571 8.7111C4.00119 8.71001 4.07553 8.72954 4.14071 8.7676L10.6647 12.5342C10.7281 12.5708 10.7808 12.6234 10.8174 12.6868C10.854 12.7503 10.8733 12.8222 10.8733 12.8954V20.428C10.8733 20.7492 10.5256 20.95 10.2473 20.7893L3.72361 17.0227C3.66019 16.9861 3.60752 16.9334 3.57091 16.87C3.53429 16.8066 3.51501 16.7346 3.51501 16.6614V9.1288C3.51501 8.888 3.71051 8.7148 3.92571 8.7111ZM20.0856 8.7111C20.3006 8.7151 20.4963 8.8879 20.4963 9.1288V16.6613C20.4963 16.8103 20.4163 16.9481 20.2876 17.0227L13.7637 20.7893C13.4857 20.9499 13.1379 20.7492 13.1379 20.4279V12.8954C13.1379 12.7464 13.2179 12.6087 13.3465 12.5341L19.8703 8.7675C19.9356 8.72943 20.01 8.7099 20.0855 8.711L20.0856 8.7111Z" />
      </svg>
    ),
  },
  {
    name: "CodeWars",
    href: "https://www.codewars.com/users/brignano",
    icon: (
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="0"
        role="img"
        viewBox="0 0 24 24"
        className="flex-shrink-0 h-5 w-5 text-slate group-hover:text-ink duration-300"
        aria-hidden="true"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title></title>
        <path d="M1.072.142A1.072 1.072 0 0 0 0 1.214v21.572a1.072 1.072 0 0 0 1.072 1.072h21.856A1.072 1.072 0 0 0 24 22.786V1.214A1.072 1.072 0 0 0 22.928.142zm9.736 1.818a.904.904 0 0 1 .828.539.784.784 0 0 1 1.274.493.639.639 0 0 1 .29-.06c.33.008.59.262.625.575a1.322 1.322 0 0 1 .624-.515 1.325 1.325 0 0 1 1.718.71 1.098 1.098 0 0 1 .306-.236 1.102 1.102 0 0 1 1.483.479 1.094 1.094 0 0 1 .12.47.994.994 0 0 1 1.322 1.214.904.904 0 0 1 .874 1.438.784.784 0 0 1 .176 1.356.639.639 0 0 1 .19.224.642.642 0 0 1-.011.613 1.326 1.326 0 0 1 .482.235 1.334 1.334 0 0 1 .258 1.842 1.098 1.098 0 0 1 .35.15 1.102 1.102 0 0 1 .337 1.516 1.094 1.094 0 0 1-.344.344.994.994 0 0 1 .228 1.318 1.006 1.006 0 0 1-.605.434.904.904 0 0 1-.803 1.482.814.814 0 0 0-.008-.04.784.784 0 0 1-1.075.873.639.639 0 0 1-.098.28.625.625 0 0 1-.43.288 1.33 1.33 0 0 1 .023.456 1.334 1.334 0 0 1-1.44 1.173 1.098 1.098 0 0 1 .054.377 1.102 1.102 0 0 1-1.128 1.072 1.098 1.098 0 0 1-.47-.12.994.994 0 0 1-1.696.583.904.904 0 0 1-1.685.075.784.784 0 0 1-1.274-.493.639.639 0 0 1-.29.064.64.64 0 0 1-.621-.58l.004-.007a1.326 1.326 0 0 1-.632.523 1.334 1.334 0 0 1-1.718-.706 1.098 1.098 0 0 1-.306.232 1.102 1.102 0 0 1-1.48-.478 1.094 1.094 0 0 1-.123-.471.994.994 0 0 1-1.318-1.21.904.904 0 0 1-.874-1.442.784.784 0 0 1-.176-1.356.639.639 0 0 1-.194-.224.642.642 0 0 1 .011-.61l.019.004a1.326 1.326 0 0 1-.497-.239 1.334 1.334 0 0 1-.262-1.845 1.098 1.098 0 0 1-.35-.146 1.102 1.102 0 0 1-.337-1.52 1.094 1.094 0 0 1 .347-.34A.994.994 0 0 1 2.88 9a.904.904 0 0 1 .803-1.48.784.784 0 0 1 1.083-.836.639.639 0 0 1 .098-.28.649.649 0 0 1 .433-.288 1.33 1.33 0 0 1-.026-.452A1.334 1.334 0 0 1 6.716 4.49a1.098 1.098 0 0 1-.06-.377 1.101 1.101 0 0 1 1.13-1.073 1.094 1.094 0 0 1 .47.115.994.994 0 0 1 1.696-.579.904.904 0 0 1 .857-.617zM3.683 7.519a.784.784 0 0 0 .008.041l-.004-.04a.904.904 0 0 0-.004-.001zM17.502 19.61a1.098 1.098 0 0 0-.002-.004h-.037a1.334 1.334 0 0 0 .039.004zM13.825 3.507a1.322 1.322 0 0 0-.008.012l.008-.011zm-2.369-.014l-.003.003a.9.9 0 0 1-.665.27.896.896 0 0 1-.583-.232.994.994 0 0 1-.986.732.99.99 0 0 1-.362-.075 1.098 1.098 0 0 1-1.061 1.046 1.326 1.326 0 0 1 .123.736 1.334 1.334 0 0 1-.725 1.035 1.1 1.1 0 0 1 .307.795 1.106 1.106 0 0 1-.232.65c.321.18.53.523.523.915a1.016 1.016 0 0 1-.07.337.915.915 0 0 1 .82.937.923.923 0 0 1-.01.138.74.74 0 0 1 .157-.01c.343.007.627.25.702.57a.661.661 0 0 1 .38-.111c.31.007.561.224.632.511a.418.418 0 0 1 .381-.015 1.352 1.352 0 0 1 .303-.63.418.418 0 0 1-.12-.143.422.422 0 0 1 .004-.392.665.665 0 0 1-.325-1.117.736.736 0 0 1-.359-.336.74.74 0 0 1 .385-1.023.747.747 0 0 0-.06.026.915.915 0 0 1-.201-.262.915.915 0 0 1 .623-1.315V6.53a1.02 1.02 0 0 1 .437-1.371 1.012 1.012 0 0 1 .553-.112 1.11 1.11 0 0 1 .598-1.054 1.12 1.12 0 0 1 .06-.026.642.642 0 0 1-.109-.21.784.784 0 0 1-.455.132.784.784 0 0 1-.662-.396zm4.573 1.512a1.326 1.326 0 0 1-.587.46 1.334 1.334 0 0 1-1.255-.142v-.011a1.11 1.11 0 0 1-.553.66 1.106 1.106 0 0 1-.683.113 1.02 1.02 0 0 1-.553.889 1.016 1.016 0 0 1-.329.105.918.918 0 0 1-.43 1.169.923.923 0 0 1-.127.056.74.74 0 0 1 .086.13.738.738 0 0 1-.168.89.661.661 0 0 1 .28.283.655.655 0 0 1-.149.796.418.418 0 0 1 .153.164c.019.034.03.068.038.101a1.356 1.356 0 0 1 .672-.015.422.422 0 0 1 .056-.142.422.422 0 0 1 .34-.194.665.665 0 0 1 .796-.848.736.736 0 0 1 .112-.478.733.733 0 0 1 1.016-.224.915.915 0 0 1 .127-.306.915.915 0 0 1 1.27-.28.915.915 0 0 1 .179.153 1.02 1.02 0 0 1 1.408-.314 1.012 1.012 0 0 1 .374.422c.355-.24.833-.261 1.214-.015a1.11 1.11 0 0 1 .209.172.642.642 0 0 1 .082-.108.784.784 0 0 1-.332-.337.784.784 0 0 1 .03-.77.9.9 0 0 1-.553-.455.896.896 0 0 1-.075-.624.994.994 0 0 1-1.117-.511.994.994 0 0 1-.104-.359 1.098 1.098 0 0 1-1.427-.43zM5.249 7.37a.784.784 0 0 1-.124.46.784.784 0 0 1-.68.362c.06.235.026.49-.112.71a.896.896 0 0 1-.5.377c.31.325.373.829.12 1.225a.99.99 0 0 1-.255.269 1.098 1.098 0 0 1 .351 1.45 1.326 1.326 0 0 1 .691.276 1.334 1.334 0 0 1 .512 1.154c.28-.064.579-.019.84.15a1.106 1.106 0 0 1 .438.53 1.02 1.02 0 0 1 1.05.03 1.016 1.016 0 0 1 .257.231.914.914 0 0 1 1.225-.224.919.919 0 0 1 .112.086.74.74 0 0 1 .071-.142.74.74 0 0 1 .852-.306.661.661 0 0 1 .1-.381.664.664 0 0 1 .763-.273.418.418 0 0 1 .246-.373 1.36 1.36 0 0 1-.358-.523v-.008a.418.418 0 0 1-.25.075.422.422 0 0 1-.344-.19.665.665 0 0 1-1.132-.243.736.736 0 0 1-.47.149.733.733 0 0 1-.718-.755.915.915 0 0 1-.329.049.915.915 0 0 1-.855-1.177h-.004a1.016 1.016 0 0 1-.993-1.042 1.012 1.012 0 0 1 .168-.534 1.11 1.11 0 0 1-.64-1.035 1.11 1.11 0 0 1 .068-.358.65.65 0 0 1-.1-.019zm11.127 2.133a.913.913 0 0 1-1.225.224.926.926 0 0 1-.112-.082.74.74 0 0 1-.067.142.74.74 0 0 1-.852.302.661.661 0 0 1-.105.385.662.662 0 0 1-.762.277.418.418 0 0 1-.063.212.426.426 0 0 1-.075.086 1.356 1.356 0 0 1 .314.564.418.418 0 0 1 .187-.04.422.422 0 0 1 .343.194.665.665 0 0 1 1.136.242.736.736 0 0 1 .467-.153c.41.008.728.348.72.755a.74.74 0 0 1 0 .008v-.005a.915.915 0 0 1 .326-.052.915.915 0 0 1 .896.941.919.919 0 0 1-.037.236c.564.015 1.008.482.993 1.046a1.012 1.012 0 0 1-.168.534 1.11 1.11 0 0 1 .647 1.035 1.11 1.11 0 0 1-.075.362l.004-.007.1.018a.784.784 0 0 1 .124-.46.784.784 0 0 1 .68-.362.9.9 0 0 1 .112-.71.896.896 0 0 1 .504-.373.994.994 0 0 1-.123-1.225.99.99 0 0 1 .257-.269 1.098 1.098 0 0 1-.35-1.453 1.326 1.326 0 0 1-.696-.273h-.003a1.334 1.334 0 0 1-.512-1.158 1.082 1.082 0 0 1-.837-.145 1.106 1.106 0 0 1-.44-.535 1.02 1.02 0 0 1-1.05-.026 1.016 1.016 0 0 1-.258-.235zm-.094 3.116l-.007.066a.74.74 0 0 0 .007-.066zm-2.864-.259a1.36 1.36 0 0 1-.363.598.418.418 0 0 1 .194.187.422.422 0 0 1-.007.396.665.665 0 0 1 .329 1.113.736.736 0 0 1 .358.336.739.739 0 0 1-.32.994.915.915 0 0 1 .197.261.91.91 0 0 1-.396 1.233.919.919 0 0 1-.224.082v.004a1.02 1.02 0 0 1-.44 1.374 1.012 1.012 0 0 1-.55.109 1.11 1.11 0 0 1-.661 1.083.642.642 0 0 1 .112.21.026.026 0 0 1-.004 0v.003a.784.784 0 0 1 .456-.134.784.784 0 0 1 .661.392.9.9 0 0 1 .665-.27.896.896 0 0 1 .587.236.994.994 0 0 1 .982-.736.99.99 0 0 1 .362.079v.022a1.1 1.1 0 0 1 1.061-1.072 1.326 1.326 0 0 1-.123-.736c.056-.46.34-.837.725-1.035l.003.004a1.102 1.102 0 0 1-.31-.795 1.106 1.106 0 0 1 .232-.654 1.02 1.02 0 0 1-.452-1.251.915.915 0 0 1-.822-.934.923.923 0 0 1 .011-.142.74.74 0 0 1-.157.015.74.74 0 0 1-.698-.572.661.661 0 0 1-.385.112.667.667 0 0 1-.627-.512.418.418 0 0 1-.217.053.418.418 0 0 1-.18-.045zm-.964.93a1.36 1.36 0 0 1-.336.042c-.112 0-.22-.012-.322-.038a.418.418 0 0 1-.06.295.422.422 0 0 1-.343.195.665.665 0 0 1-.792.844.736.736 0 0 1-.112.478.74.74 0 0 1-1.02.224.915.915 0 0 1-.127.306.915.915 0 0 1-1.266.28.919.919 0 0 1-.183-.153v.004a1.02 1.02 0 0 1-1.408.31 1.012 1.012 0 0 1-.374-.418c-.355.239-.83.261-1.214.015a1.113 1.113 0 0 1-.21-.172.65.65 0 0 1-.081.105.784.784 0 0 1 .336.336.784.784 0 0 1-.034.77.89.89 0 0 1 .553.455.896.896 0 0 1 .075.624.994.994 0 0 1 1.12.515.99.99 0 0 1 .101.355 1.098 1.098 0 0 1 1.431.43 1.326 1.326 0 0 1 .587-.46c.43-.172.896-.104 1.255.142a1.106 1.106 0 0 1 .549-.65 1.106 1.106 0 0 1 .683-.108 1.02 1.02 0 0 1 .553-.893 1.02 1.02 0 0 1 .333-.104.916.916 0 0 1 .425-1.17.919.919 0 0 1 .131-.052.736.736 0 0 1-.09-.134.738.738 0 0 1 .169-.886.661.661 0 0 1-.28-.284.67.67 0 0 1 .149-.799.418.418 0 0 1-.15-.164.418.418 0 0 1-.048-.24z"></path>
      </svg>
    ),
  },
  {
    name: "LeetCode",
    href: "https://leetcode.com/u/brignano/",
    icon: (
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="0"
        role="img"
        viewBox="0 0 24 24"
        className="flex-shrink-0 h-5 w-5 text-slate group-hover:text-ink duration-300"
        aria-hidden="true"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863s.235-1.357.702-1.824l4.319-4.38c.467-.467 1.125-.645 1.837-.645s1.357.195 1.823.662l2.697 2.606c.514.515 1.365.497 1.9-.038.535-.536.553-1.387.039-1.901l-2.609-2.636a5.055 5.055 0 0 0-2.445-1.337l2.467-2.503c.516-.514.498-1.366-.037-1.901-.535-.535-1.387-.552-1.902-.038l-10.1 10.101c-.981.982-1.494 2.337-1.494 3.835 0 1.498.513 2.895 1.494 3.875l4.347 4.361c.981.979 2.337 1.452 3.834 1.452s2.853-.512 3.835-1.494l2.609-2.637c.514-.514.496-1.365-.039-1.9s-1.386-.553-1.899-.039zM20.811 13.01H10.666c-.702 0-1.27.604-1.27 1.346s.568 1.346 1.27 1.346h10.145c.701 0 1.27-.604 1.27-1.346s-.569-1.346-1.27-1.346z" />
      </svg>
    ),
  },
  {
    name: "CodePen",
    href: "https://codepen.io/brignano",
    icon: (
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="0"
        viewBox="0 0 24 24"
        className="h-5 w-5 text-slate group-hover:text-ink duration-300"
        aria-hidden="true"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M21.838 8.445c0-.001-.001-.001 0 0l-.003-.004-.001-.001v-.001a.809.809 0 0 0-.235-.228l-9.164-6.08a.834.834 0 0 0-.898 0L2.371 8.214A.786.786 0 0 0 2 8.897v6.16a.789.789 0 0 0 .131.448v.001l.002.002.01.015v.002h.001l.001.001.001.001c.063.088.14.16.226.215l9.165 6.082a.787.787 0 0 0 .448.139.784.784 0 0 0 .45-.139l9.165-6.082a.794.794 0 0 0 .371-.685v-6.16a.793.793 0 0 0-.133-.452zm-9.057-4.172 6.953 4.613-3.183 2.112-3.771-2.536V4.273zm-1.592 0v4.189l-3.771 2.536-3.181-2.111 6.952-4.614zm-7.595 6.098 2.395 1.59-2.395 1.611v-3.201zm7.595 9.311-6.96-4.617 3.195-2.15 3.765 2.498v4.269zm.795-5.653-3.128-2.078 3.128-2.105 3.131 2.105-3.131 2.078zm.797 5.653v-4.27l3.766-2.498 3.193 2.15-6.959 4.618zm7.597-6.11-2.396-1.611 2.396-1.59v3.201z"></path>
      </svg>
    ),
  },
  {
    name: "Steam",
    href: "https://steamcommunity.com/id/brignano",
    icon: (
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="0"
        viewBox="0 0 24 24"
        className="flex-shrink-0 h-5 w-5 text-slate group-hover:text-ink duration-300"
        aria-hidden="true"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M8.21 17.32 7 16.8a2.13 2.13 0 1 0 1.17-2.93l1.28.53a1.58 1.58 0 0 1-1.22 2.92z"></path>
        <path d="M12 2a10 10 0 0 0-10 9.34l5.38 2.21a2.31 2.31 0 0 1 .47-.24A2.62 2.62 0 0 1 9 13.1l2.44-3.56a3.8 3.8 0 1 1 3.8 3.8h-.08l-3.51 2.5a2.77 2.77 0 0 1-5.47.68l-3.77-1.6A10 10 0 1 0 12 2z"></path>
        <path d="M17.79 9.5a2.53 2.53 0 1 0-2.53 2.5 2.54 2.54 0 0 0 2.53-2.5zm-4.42 0a1.9 1.9 0 1 1 1.9 1.91 1.9 1.9 0 0 1-1.9-1.92z"></path>
      </svg>
    ),
  },
  */
];

/** Where a project actually is, stated plainly. Overselling an early one is
 *  the fastest way to make the honest entries unreadable too.
 *    live     finished enough to rely on: people can use it today, or, for the
 *             setup entries, I run on it every day
 *    beta     it works and you can try it, but it is still changing or has not
 *             been proven with real users yet
 *    planned  not built yet; there is only a page about it */
export type ProjectStatus = "live" | "beta" | "planned";

/** `product` is something a visitor can use. `practice` is how the work gets
 *  done — real and public, but nobody is installing my homelab. They render in
 *  separate groups so the second kind doesn't dilute the first. */
export type ProjectKind = "product" | "practice";

/** A project's own colour from @brignano/design, one each (DESIGN.md §3 lists
 *  who has which). It tints the card's picture or glyph and nothing else.
 *  Leave it off for the family amber. */
export type ProjectMark =
  | "teal"
  | "violet"
  | "magenta"
  | "blue"
  | "green"
  | "brick"
  | "plum"
  | "olive"
  | "slate"
  | "lime";

export type Project = {
  /** Stable key: React list key, analytics label, the picture on /projects,
   *  and the detail-page route segment if the project ever earns one. */
  slug: string;
  title: string;
  /** The full story. On /projects it sits behind the card's Details button. */
  description: string;
  /** One plain sentence: what it does, in words a non-engineer follows. The
   *  homepage card and /projects show it first. */
  blurb: string;
  /** What it is and who it's for, e.g. "Desktop app · for poker players". */
  meta: string;
  mark?: ProjectMark;
  tech: string[];
  status: ProjectStatus;
  kind: ProjectKind;
  /** Named in the resume's one side-projects line. Keep this to three. The
   *  home page's list is lib/proud.ts, not this flag. */
  featured?: boolean;
  /** The homepage row under "Work I'm proud of" (lib/proud.ts), in the same
   *  shape as a case study's `home` in lib/work.ts: a headline that says why
   *  it's worth showing, then one plain sentence that is honest about its
   *  stage. Only projects listed in lib/proud.ts need one. Facts only. */
  home?: {
    kicker: string;
    headline: string;
    line: string;
  };
  /** The first is the card's action. A url starting with "/" is a page here. */
  links?: { label: string; url: string }[];
};

export interface HeroMetric {
  value: string;
  label: string;
}

// Single source of truth for the scale metrics. Keep these current — they
// render in the social card and the homepage Current Role section. The
// homepage hero shows only the first, since the other two mean nothing to a
// visitor outside engineering.
// Integrity (TSD §5.7): every figure here is CURRENT AND DOCUMENTED, never a
// forecast, and the VERB matters as much as the number:
//   4,000+ engineers  — actually on the platform (8,000 full-org = trajectory)
//   95,000+ pipelines — "supported", not "managed". We support them where they
//                       run; consolidating them onto platform tooling via a
//                       unified pipeline model is PLANNED, so any claim of
//                       managing/instrumenting them would be a forecast.
//   13,000+ repos     — "tracked". The platform has visibility across them;
//                       CI/CD instrumentation across brownfield apps is still
//                       rolling out, so "under management" would overstate.
// Deliberately three, all current-state. The 10,000+ GHEC migration is NOT
// here: two repo counts side by side made readers stop and reconcile them,
// and at 10,000 next to 13,000 a year-long migration read as the smaller
// achievement. It already appears twice in prose — the homepage "Prior:" line
// and the resume bullet — where it carries the context (under 12 months, the
// 2023 award) that a bare number in a strip cannot.
// 1,000+ 90-day adopters likewise lives on the achievement card below.
export const heroMetrics: HeroMetric[] = [
  { value: "4,000+", label: "engineers on the platform" },
  { value: "95,000+", label: "pipelines supported" },
  { value: "13,000+", label: "repositories tracked" },
];

export interface NowItem {
  label: string;
  detail: string;
  href?: string;
}

// The "Now building" strip on /coding: hands-on, current personal work.
export const nowBuilding: NowItem[] = [
  {
    label: "Homelab",
    detail: "Proxmox · Docker · Tailscale",
    href: "https://www.github.com/brignano/homelab",
  },
  {
    label: "Driftwood",
    detail: "Terraform · CloudFormation",
    href: "https://driftwood.brignano.io",
  },
  {
    label: "AI-native tooling",
    detail: "Claude Code",
    href: "https://www.github.com/brignano/ai-tools",
  },
];

// Ordered by impact at scale, biggest first; /projects renders this array
// as-is and the resume names the three `featured` ones. The home page's
// "Work I'm proud of" picks its own short list in lib/proud.ts.
//   1. Driftwood: a tool for platform teams, where one install changes how a
//      whole engineering org works, and it is live in beta.
//   2. Traffic: roads everyone in a state drives, and the easiest one for a
//      stranger to care about.
//   3. Standby: the same buyer as Driftwood, but not built yet.
//   4. Guidebook: help on any website, for any team or person.
//   5. Breakeven: a real product with a narrower reach.
//   6. HostStats and Card: small side projects.
//   7. Sites: real and taking customers, but it competes with Squarespace and
//      the rest.
// Design sits with the practice entries because it is the setup underneath
// the products, not one of them. Adding a project is one entry here, placed
// by the same test: how many people would it change things for?
//
// Private repos are deliberately absent. A card whose link goes nowhere is
// worse than no card — the visitor reaches for it, finds nothing, and leaves
// with a worse impression than if it had never been listed. A project with
// private source but a published package is listed by its public link alone.
// guidebook's source is private, so it links to its public site and its Chrome
// Web Store listing only. Add a Source link if the repo goes public. sites is
// private for the same reason, so it links to its public front door only.
// design.brignano.io is public through a hostname Access bypass; its PR
// previews on workers.dev stay private, so never link those.
export const projects: Project[] = [
  {
    slug: "driftwood",
    title: "Driftwood",
    description:
      "Diagrams of how a company's systems fit together go out of date the day after they're drawn. Driftwood keeps the diagram as a file in git and checks it against what is really running. When the two stop matching, it opens a pull request with the fix instead of leaving a picture nobody trusts. It also draws the effect of a Terraform change on the pull request, before anything is applied.",
    blurb: "When your app fails on AWS, shows what broke, why, and what the last deploy changed.",
    meta: "Developer tool · for platform teams",
    mark: "teal",
    tech: ["TypeScript", "Terraform", "Graphviz (WASM)", "Node"],
    status: "beta",
    kind: "product",
    // First on the resume's side-projects line: the strongest idea, in beta.
    featured: true,
    // Written for anyone who'd use it, not about Anthony's own repos (his ask).
    home: {
      kicker: "Developer tool",
      headline: "Driftwood draws your architecture from what's really deployed",
      line: "A tool I built for platform teams. It reads Terraform or CloudFormation and redraws the diagram before a change merges, after it deploys, and when the two drift apart.",
    },
    links: [
      { label: "Open Driftwood", url: "https://driftwood.brignano.io" },
      // No "Source" link: the repo is private, so visitors would get a 404.
      { label: "npm", url: "https://www.npmjs.com/package/@brignano/driftwood" },
    ],
  },
  {
    slug: "traffic",
    title: "Traffic",
    description:
      "A map of which highways run out of room, and why. It compares the cars each stretch carries in a day with what its lanes can hold, using the state's own public records. For Route 2 and I-84 in Hartford it goes further: a traffic simulation replays a typical week, then changes one thing at a time, like a lane or a ramp, to see how much of the wait goes away. It also shows current road work and what it costs. Connecticut is the first state. The numbers are estimates, not live traffic, and they haven't been checked against measured speeds yet.",
    blurb: "Shows why highways back up and what would fix them, starting with Connecticut.",
    meta: "Public map · for anyone who drives",
    // No mark: its own icon is the family amber.
    tech: ["Python", "SUMO", "JavaScript", "Leaflet", "Cloudflare Workers"],
    status: "beta",
    kind: "product",
    // On the home page's "Work I'm proud of" (lib/proud.ts). Always say the
    // numbers are estimates.
    home: {
      kicker: "Public map",
      headline: "Why highways back up, and what would fix them",
      line: "A map I built from public road records, starting with Connecticut. It estimates where highways run out of room, what causes the worst backups on two of them, and which change would help most.",
    },
    // No "Source" link: the repo is private.
    links: [{ label: "Open the map", url: "https://traffic.brignano.io" }],
  },
  {
    slug: "standby",
    title: "Standby",
    description:
      "When a vendor your team ships with goes down, your team stops shipping. Standby will run in a team's own AWS, Google Cloud or Azure account, or on its own servers, and keep a live, tested copy of its infrastructure state, source code and packages in another region or cloud, so deploys keep going from the copy. The first version will cover HCP Terraform. It isn't built yet: I'm looking for design partners to shape it.",
    blurb: "Keeps your team shipping when a vendor it relies on goes down.",
    meta: "Deploy tool · for platform teams",
    mark: "blue",
    tech: ["Terraform", "Cloudflare Workers"],
    status: "planned",
    kind: "product",
    // Second on the resume line: the same buyer as Driftwood, and an outage
    // stops every team that ships, so the reach is as wide.
    featured: true,
    // "See Standby", not "Apply to be a design partner": the long label
    // wrapped and pushed Details onto a row of its own. The page asks.
    links: [{ label: "See Standby", url: "https://standby.brignano.io" }],
  },
  {
    slug: "guidebook",
    title: "Guidebook",
    description:
      "Step-by-step help on any website, for anyone — a developer picking up a new tool, a team onboarding new hires, or someone learning a computer for the first time. A Chrome extension highlights each thing to click and says in plain words what to do. Record a guide by doing the task once, share it with a link, or browse the guide library. App teams can embed the same engine and check every guide in CI.",
    blurb: "Step-by-step help on any website, from a Chrome extension.",
    meta: "Chrome extension · for anyone",
    mark: "violet",
    tech: ["TypeScript", "Browser extension", "Claude", "Playwright", "Supabase"],
    status: "beta",
    kind: "product",
    // Third on the resume line: an AI-native tool backs the hero's claim.
    featured: true,
    links: [
      { label: "Try the demo", url: "https://guidebook.brignano.io" },
      {
        label: "Chrome Web Store",
        url: "https://chromewebstore.google.com/detail/kagfmiadbbingdaehochbgliomjdhfae",
      },
    ],
  },
  {
    slug: "breakeven",
    title: "Breakeven",
    description:
      "A free casino helper, with two tools so far. Count cards is a Hi-Lo card counter and trainer for blackjack: tap each card to keep the running and true count, or practise against a dealt shoe. Pot odds knows the price of every call: a desktop pot-odds and equity calculator for Texas Hold'em: enter the pot and the bet, optionally your cards and the board, and it shows the equity you need, the equity you have from 5,000 simulated hands, your outs and the cards that hurt you — then a call-or-fold verdict. Leave it running and it tracks your PokerStars hands from the files PokerStars saves, so after a session you can price-check every call and fold and see how loose or aggressive each player at your tables is. Windows and Mac downloads, nothing to install.",
    blurb: "Free casino tools: pot odds for Texas Hold'em and a card counter for blackjack.",
    meta: "Web and desktop · for card players",
    mark: "green",
    tech: ["Python", "Tkinter", "PyInstaller", "JavaScript", "GitHub Actions"],
    status: "live",
    kind: "product",
    // Ready for the home page's list (lib/proud.ts), which it left in
    // ADR-0017. A set of casino tools, never only pot odds.
    home: {
      kicker: "Casino tools",
      headline: "Breakeven: free casino tools anyone can use",
      line: "Something I built and keep adding to: a blackjack card counter and trainer, and pot odds for Texas Hold'em. Free on the web and desktop.",
    },
    links: [
      { label: "See Breakeven", url: "https://breakeven.brignano.io" },
      { label: "Download", url: "https://github.com/brignano/breakeven/releases/latest" },
      { label: "Source", url: "https://github.com/brignano/breakeven" },
    ],
  },
  {
    slug: "hoststats",
    title: "HostStats",
    description:
      "Airbnb hosts upload their CSV exports and get occupancy, booking trends and earnings back as charts. Every file is parsed in the browser — no account, no upload, and no server that could leak a year of someone's bookings.",
    blurb: "Turns Airbnb booking exports into charts, and your files never leave the browser.",
    meta: "Web app · for Airbnb hosts",
    mark: "brick",
    tech: ["Next.js", "TypeScript", "Cloudflare Workers", "Tailwind"],
    status: "live",
    kind: "product",
    links: [
      { label: "Open HostStats", url: "https://hoststats.brignano.io" },
      { label: "Source", url: "https://github.com/brignano/hoststats" },
    ],
  },
  {
    slug: "card",
    title: "Card",
    description:
      "An interactive terminal business card, run with npx brignano. Gradient ASCII intro, live GitHub stats fetched on a 1.5-second leash so it never hangs, and quick actions to copy my email, open my socials or save a vCard.",
    blurb: "A business card you open in a terminal by typing npx brignano.",
    meta: "Terminal app · for developers",
    mark: "slate",
    tech: ["Node", "TypeScript", "npm"],
    status: "live",
    kind: "product",
    links: [
      { label: "Run it", url: "https://www.npmjs.com/package/brignano" },
      { label: "Source", url: "https://github.com/brignano/card" },
    ],
  },
  {
    slug: "sites",
    title: "Sites",
    description:
      "A better website you can update yourself. Clean, fast sites for local businesses that work on every phone and show up on Google. Each one starts as a free preview on a brignano.io subdomain, then moves to the business's own domain, whether that's the URL they already have or a new one, so the site carries their brand. Owners log in to change their hours, photos or words, and the site updates about a minute later.",
    blurb: "Websites small businesses can update themselves, with a free preview first.",
    meta: "Websites · for small businesses",
    mark: "magenta",
    tech: ["Cloudflare Workers", "JavaScript", "YAML", "Cloudflare Access"],
    status: "beta",
    kind: "product",
    links: [{ label: "Get a free preview", url: "https://sites.brignano.io" }],
  },
  {
    slug: "design",
    title: "Design",
    description:
      "The token system every other surface here is built on. Three colour layers so no colour does two jobs — brand for identity, one interactive hue for every control, conventional hues for state. Every token and component has a live preview in light and dark, and a decision log records why each value is what it is.",
    blurb: "The colours, type and parts every site here is built from.",
    meta: "Design system",
    mark: "plum",
    tech: ["CSS", "Design tokens", "npm"],
    status: "beta",
    kind: "practice",
    links: [
      { label: "See it live", url: "https://design.brignano.io" },
      { label: "npm", url: "https://www.npmjs.com/package/@brignano/design" },
      { label: "Source", url: "https://github.com/brignano/design" },
    ],
  },
  {
    slug: "ai-tools",
    title: "AI Tools",
    description:
      "One source of truth for my AI-agent setup — context, slash commands, output styles, permissions and MCP servers — symlinked into place by an installer so every machine I work on behaves the same way.",
    blurb: "One setup for my AI coding agents, installed the same way on every machine.",
    meta: "Agent setup",
    mark: "olive",
    tech: ["Shell", "PowerShell", "Claude Code", "MCP"],
    status: "live",
    kind: "practice",
    links: [{ label: "Source", url: "https://github.com/brignano/ai-tools" }],
  },
  {
    slug: "homelab",
    title: "Homelab",
    description:
      "A mini PC running Proxmox, Docker and Tailscale, with Prometheus and Grafana for metrics, and Home Assistant for the house. It messages me when something stops. Documented well enough that I could rebuild the whole thing from the repo.",
    blurb: "A mini PC at home for my movies, photos and projects. See how it grew, one chapter at a time.",
    meta: "Home server",
    mark: "lime",
    tech: ["Proxmox", "Docker", "Tailscale", "Prometheus", "Grafana", "Home Assistant"],
    status: "live",
    kind: "practice",
    // On the home page's "Work I'm proud of" (lib/proud.ts).
    home: {
      kicker: "Home server",
      headline: "I run my own servers on a mini PC at home",
      line: "Movies, photos, the smart home and tests for my other projects, on one box I set up myself and can rebuild from the repo.",
    },
    links: [
      { label: "See how it grew", url: "/projects/homelab" },
      { label: "Source", url: "https://github.com/brignano/homelab" },
    ],
  },
];

/** The resume's side-projects line. Deliberately capped — see `featured`. */
export const featuredProjects = projects.filter((p) => p.featured);
