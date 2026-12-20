import type { StatsData } from "@/types/wakatime";

const TOP = 5;
/** Languages under six minutes are noise (a stray config file). */
const MIN_SECONDS = 360;

/**
 * WakaTime counts file types and its own guesses as languages. These aren't
 * languages a reader would recognise, so they fold into "Other". "Ezhil" is
 * WakaTime misreading a file, not Tamil code.
 */
const NOT_LANGUAGES = new Set(
  [
    "AUTO_DETECTED",
    "IDEA_MODULE",
    "textmate",
    "Text",
    "Log",
    "CSV",
    "SourceMap",
    "GitIgnore file",
    "Git Config",
    "Git",
    "Ezhil",
    "Properties",
    "Java Properties",
    "TSConfig", // also catches WakaTime's lower-case "tsconfig"
  ].map((n) => n.toLowerCase())
);

function isLanguage(name: string) {
  const n = name.toLowerCase();
  return !NOT_LANGUAGES.has(n) && !n.startsWith("image (");
}

function hoursText(seconds: number) {
  const h = seconds / 3600;
  return `${h >= 10 ? Math.round(h).toLocaleString("en-US") : h.toFixed(1)} hrs`;
}

function shareText(seconds: number, total: number) {
  const pct = (seconds / total) * 100;
  return pct >= 1 ? `${Math.round(pct)}%` : "<1%";
}

function Bar({
  name,
  seconds,
  max,
  total,
}: StatsData & { max: number; total: number }) {
  const pct = Math.max(1, (seconds / max) * 100);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1">
      <span className="truncate">{name}</span>
      <span className="text-sm text-slate tabular-nums">
        {hoursText(seconds)}
        <span className="ml-2 inline-block min-w-[3ch] text-right text-ink-soft">
          {shareText(seconds, total)}
        </span>
      </span>
      <span
        className="col-span-2 h-2 overflow-hidden rounded-full"
        style={{ background: "var(--seq-0)" }}
        aria-hidden="true"
      >
        <span
          className="block h-full rounded-full"
          style={{ width: `${pct}%`, background: "var(--seq-3)" }}
        />
      </span>
    </li>
  );
}

/**
 * Hours per language, all time: the top five as bars, the rest behind a
 * native <details> toggle, so it renders on the server and ships no script.
 * WakaTime's own "Other" bucket always sits last.
 */
export default function LanguageBars({ data }: { data: StatsData[] }) {
  // Keyed case-insensitively, so "SVG" and "svg" are one row; the row takes
  // the spelling of whichever entry had more time.
  const byKey = new Map<string, { name: string; seconds: number; top: number }>();
  for (const d of data) {
    const name = isLanguage(d.name) ? d.name : "Other";
    const key = name.toLowerCase();
    const row = byKey.get(key);
    if (!row) {
      byKey.set(key, { name, seconds: d.seconds, top: d.seconds });
    } else {
      row.seconds += d.seconds;
      if (d.seconds > row.top) {
        row.name = name;
        row.top = d.seconds;
      }
    }
  }
  const merged = new Map<string, number>(
    [...byKey.values()].map((r) => [r.name, r.seconds])
  );
  // Tiny entries fold into "Other" too, so the percentages cover all of it.
  for (const [name, seconds] of [...merged]) {
    if (name !== "Other" && seconds < MIN_SECONDS) {
      merged.delete(name);
      merged.set("Other", (merged.get("Other") ?? 0) + seconds);
    }
  }
  const total = [...merged.values()].reduce((s, v) => s + v, 0);
  const other = merged.get("Other") ?? 0;
  merged.delete("Other");
  const sorted = [...merged.entries()]
    .map(([name, seconds]) => ({ name, seconds }))
    .sort((a, b) => b.seconds - a.seconds);
  if (other > 0) sorted.push({ name: "Other", seconds: other });
  if (sorted.length === 0) return null;

  const max = Math.max(...sorted.map((d) => d.seconds));
  const top = sorted.slice(0, TOP);
  const rest = sorted.slice(TOP);

  return (
    <div>
      <ul className="flex flex-col gap-3">
        {top.map((d) => (
          <Bar key={d.name} {...d} max={max} total={total} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="group mt-3">
          <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-[0.95rem] text-interactive-ink [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">
              Show all {sorted.length - (other > 0 ? 1 : 0)} languages
            </span>
            <span className="hidden group-open:inline">Show top five</span>
            <span aria-hidden="true" className="transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <ul className="mt-2 flex flex-col gap-3">
            {rest.map((d) => (
              <Bar key={d.name} {...d} max={max} total={total} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
