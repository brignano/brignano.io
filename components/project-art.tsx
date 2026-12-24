import type { ReactNode } from "react";

// One small drawing per project on /projects: a picture of what it does, not
// a screenshot. Screenshots go stale and are unreadable at card size on a
// phone; these stay sharp, follow light and dark, and show the one idea.
// Colours come from the classes in globals.css ("Project cards"), which draw
// in the card's mark. The numbers and labels inside are illustrative.
// Products show theirs on the card and in the details sheet; design, ai-tools
// and homelab have a glyph on the card, so theirs is only in the sheet.
const ART: Record<string, ReactNode> = {
  // A shop's site on a phone, with the Edit button owners use.
  sites: (
    <>
      <rect x="80" y="6" width="80" height="140" rx="12" className="a-card" strokeWidth="1.5" />
      <rect x="90" y="20" width="60" height="8" rx="2" className="a-mark" />
      <rect x="90" y="34" width="60" height="34" rx="3" className="a-soft" />
      <rect x="90" y="74" width="40" height="5" rx="2" className="a-soft" />
      <text x="90" y="92" className="a-t">Open 9–5</text>
      <rect x="90" y="100" width="34" height="12" rx="3" className="a-mark" opacity=".35" />
      <rect x="150" y="56" width="58" height="22" rx="11" className="a-card" strokeWidth="1.5" />
      <text x="160" y="71" className="a-tm">✎ Edit</text>
    </>
  ),
  // A web page with one button ringed and the step's tip beside it.
  guidebook: (
    <>
      <rect x="20" y="12" width="200" height="110" rx="8" className="a-card" strokeWidth="1.5" />
      <line x1="20" y1="28" x2="220" y2="28" className="a-line" strokeWidth="1.5" />
      <circle cx="32" cy="20" r="3" className="a-soft" />
      <circle cx="42" cy="20" r="3" className="a-soft" />
      <rect x="34" y="40" width="80" height="6" rx="2" className="a-soft" />
      <rect x="34" y="52" width="110" height="6" rx="2" className="a-soft" />
      <rect x="34" y="78" width="46" height="18" rx="4" className="a-soft" />
      <rect x="30" y="74" width="54" height="26" rx="7" className="a-mark-stroke" strokeWidth="2.5" />
      <rect x="96" y="70" width="104" height="34" rx="6" className="a-mark" />
      <text x="106" y="84" className="a-on" style={{ fontSize: 9 }}>Step 2 of 4</text>
      <text x="106" y="97" className="a-on" style={{ fontSize: 9, fontWeight: 600 }}>Click Save</text>
    </>
  ),
  // The model and the real thing side by side; the difference becomes a PR.
  driftwood: (
    <>
      <text x="22" y="20" className="a-t">model</text>
      <rect x="22" y="28" width="30" height="20" rx="4" className="a-card" strokeWidth="1.5" />
      <rect x="70" y="28" width="30" height="20" rx="4" className="a-card" strokeWidth="1.5" />
      <rect x="46" y="66" width="30" height="20" rx="4" className="a-card" strokeWidth="1.5" />
      <path d="M52 38h18M37 48l18 18M85 48l-18 18" className="a-line" strokeWidth="1.5" />
      <text x="140" y="20" className="a-t">real</text>
      <rect x="140" y="28" width="30" height="20" rx="4" className="a-card" strokeWidth="1.5" />
      <rect x="188" y="28" width="30" height="20" rx="4" className="a-card" strokeWidth="1.5" />
      <rect x="164" y="66" width="30" height="20" rx="4" className="a-mark" />
      <path d="M170 38h18M155 48l18 18" className="a-line" strokeWidth="1.5" />
      <path d="M203 48l-18 18" className="a-mark-stroke" strokeWidth="2" strokeDasharray="3 3" />
      <rect x="58" y="100" width="124" height="22" rx="11" className="a-card" strokeWidth="1.5" />
      <text x="120" y="115" textAnchor="middle" className="a-tm">⇄ pull request</text>
    </>
  ),
  // A terminal running the card.
  card: (
    <>
      <rect x="20" y="14" width="200" height="104" rx="8" className="a-term" />
      <circle cx="32" cy="24" r="3" className="a-soft" />
      <circle cx="42" cy="24" r="3" className="a-soft" />
      <circle cx="52" cy="24" r="3" className="a-soft" />
      <text x="32" y="48" className="a-on-term">$ npx brignano</text>
      <rect x="32" y="58" width="120" height="10" rx="2" className="a-mark" />
      <rect x="32" y="72" width="90" height="10" rx="2" className="a-mark" opacity=".6" />
      <text x="32" y="100" className="a-on-term" opacity=".75">› Copy email   › Save vCard</text>
    </>
  ),
  // Two hole cards, the equity needed against the equity held, a verdict.
  breakeven: (
    <>
      <g transform="rotate(-8 50 60)">
        <rect x="26" y="22" width="44" height="62" rx="5" className="a-card" strokeWidth="1.5" />
        <text x="34" y="42" className="a-tm" style={{ fontSize: 14 }}>A♠</text>
      </g>
      <g transform="rotate(6 90 60)">
        <rect x="62" y="24" width="44" height="62" rx="5" className="a-card" strokeWidth="1.5" />
        <text x="70" y="44" className="a-tm" style={{ fontSize: 14 }}>K♠</text>
      </g>
      <text x="128" y="34" className="a-t">need</text>
      <rect x="128" y="40" width="90" height="8" rx="4" className="a-soft" />
      <rect x="128" y="40" width="26" height="8" rx="4" className="a-slate" />
      <text x="128" y="66" className="a-t">have</text>
      <rect x="128" y="72" width="90" height="8" rx="4" className="a-soft" />
      <rect x="128" y="72" width="44" height="8" rx="4" className="a-mark" />
      <rect x="128" y="94" width="50" height="22" rx="11" className="a-mark" />
      <text x="141" y="109" className="a-on" style={{ fontWeight: 600 }}>Call</text>
    </>
  ),
  // Three lanes narrowing to two: cars packed before it, moving after it.
  traffic: (
    <>
      <text x="16" y="24" className="a-t">3 lanes</text>
      <text x="224" y="24" textAnchor="end" className="a-t">2 lanes</text>
      <path d="M12 34H228V80H156L128 103H12Z" className="a-card" strokeWidth="1.5" />
      <path d="M12 57H228M12 80H150" className="a-line" strokeWidth="1.5" strokeDasharray="7 6" />
      <rect x="20" y="41" width="16" height="9" rx="3" className="a-mark" />
      <rect x="41" y="41" width="16" height="9" rx="3" className="a-mark" />
      <rect x="62" y="41" width="16" height="9" rx="3" className="a-mark" />
      <rect x="83" y="41" width="16" height="9" rx="3" className="a-mark" />
      <rect x="104" y="41" width="16" height="9" rx="3" className="a-mark" />
      <rect x="125" y="41" width="16" height="9" rx="3" className="a-mark" />
      <rect x="28" y="64" width="16" height="9" rx="3" className="a-mark" />
      <rect x="49" y="64" width="16" height="9" rx="3" className="a-mark" />
      <rect x="70" y="64" width="16" height="9" rx="3" className="a-mark" />
      <rect x="91" y="64" width="16" height="9" rx="3" className="a-mark" />
      <rect x="112" y="64" width="16" height="9" rx="3" className="a-mark" />
      <rect x="133" y="64" width="16" height="9" rx="3" className="a-mark" />
      <rect x="20" y="87" width="16" height="9" rx="3" className="a-mark" />
      <rect x="41" y="87" width="16" height="9" rx="3" className="a-mark" />
      <rect x="62" y="87" width="16" height="9" rx="3" className="a-mark" />
      <rect x="83" y="87" width="16" height="9" rx="3" className="a-mark" />
      <rect x="104" y="87" width="16" height="9" rx="3" className="a-mark" />
      <rect x="166" y="41" width="16" height="9" rx="3" className="a-slate" />
      <rect x="204" y="41" width="16" height="9" rx="3" className="a-slate" />
      <rect x="184" y="64" width="16" height="9" rx="3" className="a-slate" />
      <text x="16" y="121" className="a-tm">backed up</text>
      <text x="224" y="98" textAnchor="end" className="a-t">moving</text>
    </>
  ),
  // A vendor down, and the team deploying from its own tested copy.
  standby: (
    <>
      <rect x="12" y="30" width="92" height="64" rx="8" className="a-card" strokeWidth="1.5" opacity=".55" />
      <text x="26" y="56" className="a-t">Vendor</text>
      <text x="26" y="76" className="a-tm">✕ down</text>
      <line x1="108" y1="62" x2="124" y2="62" className="a-line" strokeWidth="1.5" strokeDasharray="4 4" />
      <rect x="128" y="30" width="100" height="64" rx="8" className="a-card" strokeWidth="1.5" />
      <rect x="128" y="30" width="100" height="8" rx="4" className="a-mark" />
      <text x="142" y="60" className="a-t">Your copy</text>
      <text x="142" y="80" className="a-tm">✓ deploying</text>
    </>
  ),
  // A month-by-month earnings chart.
  hoststats: (
    <>
      <rect x="20" y="12" width="200" height="108" rx="8" className="a-card" strokeWidth="1.5" />
      <text x="34" y="32" className="a-t">Earnings by month</text>
      <line x1="34" y1="104" x2="206" y2="104" className="a-line" strokeWidth="1.5" />
      {[
        [40, 26],
        [62, 38],
        [84, 46],
        [106, 34],
        [128, 54],
        [150, 60],
        [172, 42],
      ].map(([x, h]) => (
        <rect
          key={x}
          x={x}
          y={104 - h}
          width="14"
          height={h}
          rx="2"
          className="a-mark"
          opacity={x === 150 ? 1 : 0.45}
        />
      ))}
    </>
  ),
  // Colours, type and parts on one sheet: what every site is built from.
  design: (
    <>
      <rect x="20" y="12" width="200" height="106" rx="8" className="a-card" strokeWidth="1.5" />
      <text x="34" y="32" className="a-t">colour</text>
      <rect x="34" y="40" width="22" height="22" rx="5" className="a-mark" />
      <rect x="60" y="40" width="22" height="22" rx="5" className="a-mark" opacity=".6" />
      <rect x="86" y="40" width="22" height="22" rx="5" className="a-mark" opacity=".3" />
      <text x="34" y="80" className="a-t">type</text>
      <text x="34" y="106" className="a-tm" style={{ fontSize: 22 }}>Aa</text>
      <rect x="70" y="90" width="38" height="5" rx="2" className="a-slate" />
      <rect x="70" y="101" width="26" height="5" rx="2" className="a-soft" />
      <line x1="122" y1="24" x2="122" y2="106" className="a-line" strokeWidth="1.5" />
      <text x="136" y="32" className="a-t">parts</text>
      <rect x="136" y="40" width="70" height="22" rx="6" className="a-mark" />
      <text x="171" y="55" textAnchor="middle" className="a-on" style={{ fontWeight: 600 }}>Button</text>
      <rect x="136" y="70" width="32" height="16" rx="8" className="a-mark" opacity=".45" />
      <circle cx="160" cy="78" r="5.5" className="a-card" strokeWidth="1.5" />
      <rect x="136" y="94" width="70" height="12" rx="4" className="a-soft" />
    </>
  ),
  // One setup, copied onto every machine.
  "ai-tools": (
    <>
      <rect x="16" y="35" width="82" height="60" rx="8" className="a-card" strokeWidth="1.5" />
      <rect x="16" y="35" width="82" height="8" rx="4" className="a-mark" />
      <text x="28" y="62" className="a-t">one setup</text>
      <rect x="28" y="71" width="50" height="5" rx="2" className="a-soft" />
      <rect x="28" y="81" width="36" height="5" rx="2" className="a-soft" />
      <path d="M98 65h48M122 65V25h24M122 65v40h24" className="a-mark-stroke" strokeWidth="1.5" strokeDasharray="3 3" />
      {[
        [12, "laptop"],
        [52, "desktop"],
        [92, "server"],
      ].map(([y, name]) => (
        <g key={name}>
          <rect x="146" y={y} width="78" height="26" rx="6" className="a-card" strokeWidth="1.5" />
          <text x="155" y={Number(y) + 17} className="a-tm">✓</text>
          <text x="169" y={Number(y) + 17} className="a-t">{name}</text>
        </g>
      ))}
    </>
  ),
  // A mini PC on the desk and the things it runs.
  homelab: (
    <>
      <path d="M53 40v24M120 40v24M187 40v24" className="a-line" strokeWidth="1.5" />
      {[
        [22, "movies"],
        [89, "photos"],
        [156, "house"],
      ].map(([x, name]) => (
        <g key={name}>
          <rect x={x} y="14" width="62" height="26" rx="6" className="a-card" strokeWidth="1.5" />
          <text x={Number(x) + 31} y="31" textAnchor="middle" className="a-t">{name}</text>
        </g>
      ))}
      <rect x="40" y="64" width="160" height="46" rx="9" className="a-card" strokeWidth="1.5" />
      <rect x="40" y="64" width="160" height="8" rx="4" className="a-mark" />
      <circle cx="58" cy="92" r="5" className="a-mark" />
      <rect x="74" y="88" width="16" height="8" rx="2" className="a-soft" />
      <rect x="96" y="88" width="16" height="8" rx="2" className="a-soft" />
      <path d="M140 84v16M150 84v16M160 84v16M170 84v16M180 84v16" className="a-line" strokeWidth="2.5" />
      <rect x="58" y="110" width="20" height="5" rx="2" className="a-slate" />
      <rect x="162" y="110" width="20" height="5" rx="2" className="a-slate" />
    </>
  ),
};

/** Whether a project has a drawing, so nothing shows an empty tinted box. */
export const hasProjectArt = (slug: string) => slug in ART;

export default function ProjectArt({ slug }: { slug: string }) {
  const art = ART[slug];
  if (!art) return null;
  return (
    <svg
      viewBox="0 0 240 130"
      className="project-art block w-[82%] max-w-[300px] h-auto max-h-[86%] p-0"
      aria-hidden="true"
      focusable="false"
    >
      {art}
    </svg>
  );
}
