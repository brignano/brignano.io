import { Fragment } from "react";

// The one picture in the GitHub migration note: repositories, drawn as crates
// marked with a branch, ride a cable from the old server up to the cloud while
// people keep working. A still drawing, site colours only. Shapes repeat, so
// each is a small component placed by x and y; the ground is at y = 290.

type Point = [number, number];

const INK = "var(--ink)";
const METAL = "var(--neutral-600)";
const CRATE = "var(--mark)";
const PAPER = "var(--card)";

function Crate({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 30})`}>
      <rect width="30" height="30" rx="3" fill={CRATE} />
      <path d="M9 22V8M9 18c0-6 12-2 12-9" stroke={PAPER} strokeWidth="2" />
      <g fill={PAPER}>
        <circle cx="9" cy="22" r="2.6" />
        <circle cx="9" cy="8" r="2.6" />
        <circle cx="21" cy="9" r="2.6" />
      </g>
    </g>
  );
}

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="currentColor"
      className="text-card dark:text-[var(--neutral-400)]"
    >
      <rect y="30" width="150" height="34" rx="17" />
      <circle cx="46" cy="32" r="24" />
      <circle cx="84" cy="22" r="32" />
      <circle cx="118" cy="36" r="20" />
    </g>
  );
}

function Tree({ x, scale }: { x: number; scale: number }) {
  return (
    <g transform={`translate(${x} 290) scale(${scale})`}>
      <path d="M-2 0h4v-12h-4z" fill="var(--larch-deep)" />
      <path
        d="M0-62L16-28H9L20-9H-20L-9-28H-16z"
        fill="var(--forest)"
      />
    </g>
  );
}

/** Someone standing: x and y are between the feet, arms start at the shoulders. */
function Person({
  x,
  y,
  arms,
  color,
}: {
  x: number;
  y: number;
  arms: string;
  color: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={color}>
      <path d="M0-16l-6 16M0-16l6 16" strokeWidth="5" />
      <path d="M0-32v16" strokeWidth="11" />
      <path d={arms} strokeWidth="4" />
      <circle cy="-43" r="7" fill={color} stroke="none" />
    </g>
  );
}

/** Someone working at a desk. `flip` faces them the other way. */
function Desk({ x, color, flip }: { x: number; color: string; flip?: boolean }) {
  return (
    <g
      transform={`translate(${x} 290) scale(${flip ? -1 : 1} 1)`}
      stroke={METAL}
      strokeWidth="3"
    >
      <path d="M8-20h40M14-20V0M42-20V0" />
      <path d="M26-42h16v18H26z" fill={PAPER} strokeWidth="2.5" />
      <path d="M34-24v4" />
      <g stroke={color}>
        <path d="M-8-14h12v14" strokeWidth="5" />
        <path d="M-8-34v19" strokeWidth="11" />
        <path d="M-8-29l12 8h10" strokeWidth="4" />
        <circle cx="-7" cy="-45" r="7" fill={color} stroke="none" />
      </g>
      <path d="M-16-13h16M-8-13V0" />
    </g>
  );
}

function Server({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="70" height="142" rx="6" fill={METAL} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(7 ${7 + i * 22})`}>
          <rect width="56" height="16" rx="2" fill={PAPER} />
          <circle
            cx="8"
            cy="8"
            r="2.6"
            fill={i % 3 === 1 ? CRATE : "var(--success)"}
          />
          <circle cx="16" cy="8" r="2.6" fill="var(--success)" />
          <path d="M27 8h20" stroke="var(--neutral-300)" strokeWidth="2.5" />
        </g>
      ))}
    </g>
  );
}

// The cable sags between the two posts; crates hang from points along it.
const FROM: Point = [112, 112];
const SAG: Point = [310, 176];
const TO: Point = [494, 92];
const HANGING = [
  { at: 0.2, size: 26 },
  { at: 0.42, size: 26 },
  { at: 0.64, size: 24 },
  { at: 0.84, size: 22 },
];

function onCable(t: number): Point {
  const along = (i: 0 | 1) =>
    Math.round(
      ((1 - t) ** 2 * FROM[i] + 2 * t * (1 - t) * SAG[i] + t * t * TO[i]) * 100
    ) / 100;
  return [along(0), along(1)];
}

export default function MigrationPicture() {
  return (
    <figure className="mb-10">
      <svg
        viewBox="0 0 600 340"
        role="img"
        aria-label="Crates marked with a branch ride a cable from a rack of servers up to a cloud while people work at desks below"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block w-full rounded-[var(--radius-lg)] bg-[var(--info-surface)]"
      >
        <Cloud x={200} y={28} scale={0.5} />
        <Cloud x={330} y={18} scale={0.36} />
        <path
          d="M0 290V236c70-34 130-20 190 8s150 10 210-14 150-24 200 6v54z"
          fill="var(--neutral-100)"
        />
        <rect y="290" width="600" height="50" fill="var(--neutral-200)" />
        <Tree x={398} scale={1} />
        <Tree x={420} scale={0.7} />
        <Tree x={560} scale={0.9} />

        {/* Where they land. */}
        <Cloud x={424} y={120} scale={1.12} />
        <path d="M494 152V84M484 92h20" stroke={METAL} strokeWidth="5" />
        <Crate x={516} y={122} size={26} />
        <Crate x={543} y={122} size={26} />
        <Crate x={529} y={96} size={26} />
        <Person
          x={464}
          y={160}
          arms="M0-27l14-10M0-27l-9 13"
          color="var(--forest)"
        />

        {/* The old server, and the ride up. */}
        <Server x={30} y={148} />
        <path d="M112 290V104M102 112h20" stroke={METAL} strokeWidth="5" />
        <path d={`M${FROM}Q${SAG} ${TO}`} stroke={METAL} strokeWidth="2" />
        {HANGING.map(({ at, size }) => {
          const [x, y] = onCable(at);
          return (
            <Fragment key={at}>
              <path d={`M${x} ${y}v14`} stroke={METAL} strokeWidth="2" />
              <circle cx={x} cy={y} r="3" fill={METAL} />
              <Crate x={x - size / 2} y={y + 14} size={size} />
            </Fragment>
          );
        })}
        <Crate x={128} y={262} size={28} />
        <Crate x={158} y={262} size={28} />
        <Crate x={143} y={234} size={28} />
        <Person
          x={204}
          y={290}
          arms="M0-27l-13-2M0-27l-12 4"
          color={INK}
        />

        {/* Everyone else, still working. */}
        <Desk x={268} color="var(--rust)" />
        <Desk x={352} color="var(--forest)" flip />
      </svg>
      <figcaption className="mt-3 text-sm text-slate">
        One repository at a time, while everyone keeps working. An
        illustration.
      </figcaption>
    </figure>
  );
}
