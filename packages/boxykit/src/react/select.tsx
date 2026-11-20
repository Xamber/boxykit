"use client";

import type { ComponentProps, ReactElement } from "react";
import { classNames } from "./class-names.js";
import { useFieldControl } from "./field.js";
import type { InputSize } from "./input.js";

/** The native select; give it `<option>`s. All native props but `size` pass through. `invalid` sets aria-invalid; `size` is the Input's. */
export function Select({
  className,
  invalid = false,
  size = "normal",
  "aria-describedby": describedBy,
  ...props
}: { invalid?: boolean; size?: InputSize } & Omit<ComponentProps<"select">, "size">): ReactElement {
  const field = useFieldControl(describedBy, invalid);

  return (
    <select
      className={classNames("boxy-select", size !== "normal" && `boxy-select-${size}`, className)}
      {...field}
      {...props}
    />
  );
}
