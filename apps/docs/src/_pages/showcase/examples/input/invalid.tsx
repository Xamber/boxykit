import { Field, Input } from "boxykit/react";

export function InputInvalid() {
  return (
    <Field label="Email" error="Enter an address like mia@example.com.">
      <Input type="email" defaultValue="not an email" />
    </Field>
  );
}
