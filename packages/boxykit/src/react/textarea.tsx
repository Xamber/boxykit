"use client";

import type { ComponentProps, ReactElement } from "react";
import { classNames } from "./class-names.js";
import { useFieldControl } from "./field.js";

/** A text field of several lines; all native textarea props pass through. `invalid` sets aria-invalid. */
export function Textarea({
  className,
  invalid = false,
  "aria-describedby": describedBy,
  ...props
}: { invalid?: boolean } & ComponentProps<"textarea">): ReactElement {
  const field = useFieldControl(describedBy, invalid);

  return (
    <textarea
      className={classNames("boxy-textarea", className)}
      {...field}
      {...props}
    />
  );
}
