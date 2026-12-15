import type { ReactElement } from "react";
import { classNames } from "./class-names.js";

export type ToggleOption<T> = { value: T; label: string };

/** Normal (the default): as tall as a normal field; small: as tall as a small one. */
export type ToggleGroupSize = "normal" | "small";

/** One strip of options where exactly one is on, like radio buttons. `label` names the group for screen readers. */
export function ToggleGroup<T extends string | number>({
  className,
  size = "normal",
  label,
  options,
  value,
  onChange,
}: {
  className?: string;
  size?: ToggleGroupSize;
  label: string;
  options: ToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
}): ReactElement {
  return (
    <div className={classNames("boxy-toggle-group", size === "small" && "boxy-toggle-group-small", className)} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          className="boxy-toggle-group-option"
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => {
            onChange(o.value);
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
