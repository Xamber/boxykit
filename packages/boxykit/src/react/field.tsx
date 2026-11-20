"use client";

import { createContext, use, useId } from "react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "./class-names.js";

type FieldState = { messageId?: string; invalid: boolean };

// What a Field tells the control inside it. Context, not cloneElement: a child rendered on the server reaches a
// client component already rendered, with no props to read.
const FieldContext = createContext<FieldState | null>(null);

/** The attributes a control inside a Field adds: the message after its own descriptions, and the error's invalid. */
export type FieldControlProps = { "aria-describedby"?: string; "aria-invalid"?: true };

/** For the kit's controls: `describedBy` and `invalid` are the control's own. */
export function useFieldControl(describedBy: string | undefined, invalid: boolean): FieldControlProps {
  const field = use(FieldContext);
  const ids = [describedBy, field?.messageId].filter(Boolean).join(" ");
  const attributes: FieldControlProps = {};

  if (ids) attributes["aria-describedby"] = ids;
  if (invalid || field?.invalid) attributes["aria-invalid"] = true;

  return attributes;
}

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

/**
 * A caption over a form control, and a message under it: `<Field label="Email" error="…"><Input /></Field>`.
 * The <label> wraps the caption and the control, so no id is needed. `hint` goes under the control; `error` goes
 * there instead and marks the control invalid, so its line and the message turn red. The kit's controls (Input,
 * Select, Textarea, NumberInput) tie the message to themselves with aria-describedby; any other control needs it
 * by hand. `full` takes the whole width of Fields in columns.
 */
export function Field({
  className,
  label,
  hint,
  error,
  full = false,
  children,
  ...props
}: { label: ReactNode; hint?: ReactNode; error?: ReactNode; full?: boolean } & ComponentProps<"div">): ReactElement {
  const messageId = `${useId()}-message`;
  const invalid = filled(error);
  let message = hint;

  if (invalid) message = error;

  const shown = filled(message);
  let state: FieldState = { invalid };

  if (shown) state = { messageId, invalid };

  return (
    <FieldContext value={state}>
      <div className={classNames("boxy-field", full && "boxy-field-full", className)} {...props}>
        <label className="boxy-field-main">
          <span className="boxy-field-label">{label}</span>
          {children}
        </label>
        {shown && (
          <p className="boxy-field-message" id={messageId}>
            {message}
          </p>
        )}
      </div>
    </FieldContext>
  );
}

/**
 * How Fields lays its fields out. "stack": one under another. "columns": two across from sm.
 * "row": side by side on one line, wrapping. "aside": from sm the labels beside the controls, in a column of their own.
 */
export type FieldsLayout = "stack" | "columns" | "row" | "aside";

/** A group of Fields, and whatever goes with them (a ChoiceList, a button), laid out by `layout`. */
export function Fields({
  className,
  layout = "stack",
  ...props
}: ComponentProps<"div"> & {
  layout?: FieldsLayout;
}): ReactElement {
  return (
    <div className={classNames("boxy-fields", layout !== "stack" && `boxy-fields-${layout}`, className)} {...props} />
  );
}
