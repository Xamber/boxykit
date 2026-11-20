"use client";

import { Button } from "boxykit/react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

// How long "Copied" stays before the label comes back.
const DONE_MS = 2000;

type State = "idle" | "copied" | "failed";

/**
 * Puts the text on the clipboard. A promise goes in as a ClipboardItem, since Safari only allows a write while
 * the click is still being handled, not after a fetch.
 */
async function copy(text: string | Promise<string>): Promise<void> {
  if (typeof text === "string") {
    await navigator.clipboard.writeText(text);

    return;
  }

  if ("ClipboardItem" in window) {
    const blob = text.then((t) => new Blob([t], { type: "text/plain" }));

    await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);

    return;
  }

  await navigator.clipboard.writeText(await text);
}

/** A tiny outline button that copies `text()` and says so for two seconds. */
export function CopyButton({
  label,
  text,
}: {
  label: string;
  text: () => string | Promise<string>;
}): ReactElement {
  const [state, setState] = useState<State>("idle");

  useEffect(() => {
    if (state === "idle") return;

    const timer = setTimeout(() => {
      setState("idle");
    }, DONE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [state]);

  const labels: Record<State, string> = { idle: label, copied: "Copied", failed: "Couldn’t copy" };

  return (
    <Button
      look="outline"
      size="tiny"
      onClick={() => {
        copy(text()).then(
          () => {
            setState("copied");
          },
          () => {
            setState("failed");
          },
        );
      }}
    >
      <span aria-live="polite">{labels[state]}</span>
    </Button>
  );
}
