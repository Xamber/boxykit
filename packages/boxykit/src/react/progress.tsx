import type { ReactElement } from "react";
import { classNames } from "./class-names.js";

const RADIUS = 7;
// Rounded, so the markup stays readable for those who copy it as HTML.
const CIRCUMFERENCE = 43.98;
const QUARTER = 11;

export type RingSize = "normal" | "large";

/** A small ring filled clockwise to `value` (0–1); `title` says what it means, e.g. "40% done". */
export function ProgressRing({
  className,
  value,
  title,
  size = "normal",
}: {
  className?: string;
  value: number;
  title: string;
  size?: RingSize;
}): ReactElement {
  return (
    <svg
      className={classNames("boxy-progress-ring", size === "large" && "boxy-progress-ring-large", className)}
      viewBox="0 0 18 18"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <circle className="boxy-progress-ring-track" cx="9" cy="9" r={RADIUS} />
      <circle
        className="boxy-progress-ring-value"
        cx="9"
        cy="9"
        r={RADIUS}
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={Math.round(CIRCUMFERENCE * (1 - value) * 100) / 100}
        transform="rotate(-90 9 9)"
      />
    </svg>
  );
}

/** The ring with a quarter of it running round: something is under way. */
export function Spinner({
  className,
  title = "Loading",
  size = "normal",
}: {
  className?: string;
  title?: string;
  size?: RingSize;
}): ReactElement {
  return (
    <svg
      className={classNames("boxy-spinner", size === "large" && "boxy-spinner-large", className)}
      viewBox="0 0 18 18"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <circle className="boxy-spinner-track" cx="9" cy="9" r={RADIUS} />
      <circle
        className="boxy-spinner-value"
        cx="9"
        cy="9"
        r={RADIUS}
        strokeDasharray={`${String(QUARTER)} ${String(CIRCUMFERENCE)}`}
      />
    </svg>
  );
}

const CELLS = 100;
// A twentieth of the squares beam while unfinished: the last 5, or 10 in a wide one.
const RECENT_SHARE = 20;

function cellState(index: number, filled: number, recent: number): string | undefined {
  if (index >= filled) return undefined;

  if (index >= filled - recent) return "recent";

  return "filled";
}

/**
 * 100 squares in the text color, filled in the accent row by row from the top left to `value` (0–1), one a percent;
 * `title` says what it means. `wide`: 200 of them, twice as wide, like a wide Tile. `unfinished`: the work goes on,
 * so the last few filled are the soft accent, beaming.
 */
export function ProgressTile({
  className,
  value,
  title,
  wide = false,
  unfinished = false,
}: {
  className?: string;
  value: number;
  title: string;
  wide?: boolean;
  unfinished?: boolean;
}): ReactElement {
  const share = Math.min(Math.max(value, 0), 1);
  const cells = wide ? CELLS * 2 : CELLS;
  const filled = Math.round(share * cells);
  const recent = unfinished ? cells / RECENT_SHARE : 0;

  return (
    <div
      className={classNames("boxy-progress-tile", wide && "boxy-progress-tile-wide", className)}
      role="progressbar"
      aria-label={title}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(share * 100)}
      aria-busy={unfinished || undefined}
    >
      {Array.from({ length: cells }, (_, index) => (
        <span key={index} className="boxy-progress-tile-cell" data-state={cellState(index, filled, recent)} />
      ))}
    </div>
  );
}
