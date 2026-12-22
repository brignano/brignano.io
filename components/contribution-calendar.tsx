import ContributionTooltip from "@/components/contribution-tooltip";
import type { ContributionYear } from "@/lib/contributions";

/**
 * A GitHub-style contribution calendar as plain SVG.
 *
 * Replaces react-github-calendar, which cost the /coding page ~500 ms of
 * main-thread time on a phone for a grid of 371 squares. The grid renders on
 * the server and themes itself through the `--seq-*` design tokens; the only
 * JavaScript is ContributionTooltip, one listener around the whole grid.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAY_LABELS: Record<number, string> = { 1: "Mon", 3: "Wed", 5: "Fri" };
const DAY_MS = 86_400_000;

interface ContributionCalendarProps {
  data: ContributionYear;
  /** Square size in px. */
  blockSize?: number;
  /** Gap between squares in px. */
  blockMargin?: number;
  fontSize?: number;
  /** The "Less … More" ramp under the grid. */
  showLegend?: boolean;
  /** Footer line; `{{count}}` and `{{year}}` are substituted. */
  totalLabel?: string;
  /** Keep only the most recent N week columns (see `weeksThatFit`). */
  maxWeeks?: number;
  /**
   * Shrink to the container when it is narrower than the grid, instead of
   * overflowing it. Never grows past the grid's own size.
   */
  fluid?: boolean;
}

function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/** "3 contributions on Fri, Dec 4, 2026" */
function dayLabel(count: number, iso: string) {
  const date = new Date(parseDate(iso)).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const amount = count === 0 ? "No" : count.toLocaleString("en-US");
  return `${amount} ${count === 1 ? "contribution" : "contributions"} on ${date}`;
}

/** Width of the Mon/Wed/Fri label gutter; shared with `weeksThatFit`. */
function weekdayLabelWidth(fontSize: number) {
  return Math.round(fontSize * 2.4);
}

/**
 * How many week columns fit in `width` px at the given sizes, so a caller can
 * pass the result as `maxWeeks` and show the latest weeks without scrolling.
 */
export function weeksThatFit(
  width: number,
  { blockSize = 12, blockMargin = 4, fontSize = 14 } = {}
) {
  const step = blockSize + blockMargin;
  return Math.max(1, Math.floor((width - weekdayLabelWidth(fontSize) + blockMargin) / step));
}

export default function ContributionCalendar({
  data,
  blockSize = 12,
  blockMargin = 4,
  fontSize = 14,
  showLegend = true,
  totalLabel = "{{count}} contributions in {{year}}",
  maxWeeks,
  fluid = false,
}: ContributionCalendarProps) {
  const { days, year, total } = data;
  if (days.length === 0) return null;

  // Columns are weeks starting on Sunday, like GitHub's own graph. The first
  // column begins on the Sunday on or before the first day of data.
  const firstDay = parseDate(days[0].date);
  const firstSunday = firstDay - new Date(firstDay).getUTCDay() * DAY_MS;
  const step = blockSize + blockMargin;
  const labelWidth = weekdayLabelWidth(fontSize);
  const monthHeight = fontSize + 6;

  const allCells = days.map((day) => {
    const t = parseDate(day.date);
    const index = Math.round((t - firstSunday) / DAY_MS);
    return {
      ...day,
      col: Math.floor(index / 7),
      row: index % 7,
      month: new Date(t).getUTCMonth(),
    };
  });
  const allColumns = allCells.reduce((max, c) => Math.max(max, c.col + 1), 0);
  // Drop the oldest weeks when only the latest N should show.
  const skip = maxWeeks ? Math.max(0, allColumns - maxWeeks) : 0;
  const cells = skip
    ? allCells.filter((c) => c.col >= skip).map((c) => ({ ...c, col: c.col - skip }))
    : allCells;
  const columns = allColumns - skip;

  // One label where each month starts, unless it would crowd the previous one.
  // A trimmed grid can open on the tail of a month; when the next month starts
  // within three columns, label that one instead of the stub.
  const monthStarts: { col: number; month: number }[] = [];
  for (const cell of cells) {
    if (monthStarts[monthStarts.length - 1]?.month !== cell.month) {
      monthStarts.push({ col: cell.col, month: cell.month });
    }
  }
  if (skip && monthStarts.length > 1 && monthStarts[1].col < 3) {
    monthStarts.shift();
  }
  const monthLabels: { col: number; label: string }[] = [];
  let lastLabelCol = -10;
  for (const { col, month } of monthStarts) {
    if (col - lastLabelCol < 3) continue;
    monthLabels.push({ col, label: MONTHS[month] });
    lastLabelCol = col;
  }

  const width = labelWidth + columns * step - blockMargin;
  const height = monthHeight + 7 * step - blockMargin;
  const footer = totalLabel
    .replace("{{count}}", total.toLocaleString("en-US"))
    .replace("{{year}}", String(year));

  return (
    <div className="text-ink-soft" style={{ fontSize }}>
      <ContributionTooltip label={footer}>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={footer}
          className={fluid ? "block h-auto w-full" : "block max-w-none"}
          style={fluid ? { maxWidth: width } : undefined}
        >
          {monthLabels.map(({ col, label }) => (
            <text
              key={`${label}-${col}`}
              x={labelWidth + col * step}
              y={fontSize}
              fill="currentColor"
              fontSize={fontSize}
            >
              {label}
            </text>
          ))}
          {Object.entries(WEEKDAY_LABELS).map(([row, label]) => (
            <text
              key={label}
              x={0}
              y={monthHeight + Number(row) * step + blockSize * 0.8}
              fill="currentColor"
              fontSize={fontSize}
            >
              {label}
            </text>
          ))}
          {cells.map((cell) => (
            <rect
              key={cell.date}
              x={labelWidth + cell.col * step}
              y={monthHeight + cell.row * step}
              width={blockSize}
              height={blockSize}
              rx={2}
              // The see-through stroke covers the gaps, so moving between
              // days never flickers and small phone squares are easier to hit.
              stroke="transparent"
              strokeWidth={blockMargin}
              pointerEvents="all"
              className="data-active:stroke-ink data-active:stroke-2"
              style={{ fill: `var(--seq-${cell.level})` }}
              data-tip={dayLabel(cell.count, cell.date)}
            />
          ))}
        </svg>
      </ContributionTooltip>
      <div className="mt-2 flex items-center justify-between gap-4">
        <span>{footer}</span>
        {showLegend && (
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            Less
            {[0, 1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className="inline-block rounded-[2px]"
                style={{
                  width: blockSize,
                  height: blockSize,
                  background: `var(--seq-${level})`,
                }}
              />
            ))}
            More
          </span>
        )}
      </div>
    </div>
  );
}
