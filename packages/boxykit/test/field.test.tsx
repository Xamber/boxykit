import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field, Input, NumberInput, Select, Textarea } from "../src/react/index.js";

describe("Field", () => {
  it("names its control with the caption", () => {
    render(
      <Field label="Email">
        <Input />
      </Field>,
    );

    expect(screen.getByRole("textbox", { name: "Email" })).toBeTruthy();
  });

  it("ties a hint to the control, after its own descriptions, without marking it invalid", () => {
    render(
      <Field label="Email" hint="Receipts go here.">
        <Input aria-describedby="other" />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    const ids = input.getAttribute("aria-describedby")?.split(" ") ?? [];

    expect(ids[0]).toBe("other");
    expect(document.getElementById(ids[1] ?? "")?.textContent).toBe("Receipts go here.");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  });

  it("shows an error instead of the hint and marks the control invalid", () => {
    render(
      <Field label="Email" hint="Receipts go here." error="Enter an address.">
        <Input />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });

    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Enter an address.")).toBeTruthy();
    expect(screen.queryByText("Receipts go here.")).toBeNull();
  });

  it("leaves the control's own invalid alone", () => {
    render(
      <Field label="Email">
        <Input invalid />
      </Field>,
    );

    expect(screen.getByRole("textbox", { name: "Email" }).getAttribute("aria-invalid")).toBe("true");
  });

  it.each([
    ["Select", <Select key="s" />, "combobox"],
    ["Textarea", <Textarea key="t" />, "textbox"],
    ["NumberInput", <NumberInput key="n" unit="%" />, "spinbutton"],
  ] as const)("reaches %s", (_name, control, role) => {
    render(
      <Field label="Value" error="Too much.">
        {control}
      </Field>,
    );
    // A unit is part of the label, so the name only starts with the caption.
    const element = screen.getByRole(role, { name: /^Value/ });

    expect(element.getAttribute("aria-invalid")).toBe("true");
    expect(element.getAttribute("aria-describedby")).toBeTruthy();
  });
});
