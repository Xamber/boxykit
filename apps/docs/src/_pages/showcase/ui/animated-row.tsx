"use client";

import { Button } from "boxykit/react";
import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import { ProgressTileExample } from "../examples/progress/tile";
import { ExampleRow } from "./example-row";

const TARGET = 55;
const DURATION = 5000;

/** The ProgressTile's row: Animate runs it from 0 to 55% in 5 seconds, unfinished on the way. */
export function AnimatedRow(row: Omit<ComponentProps<typeof ExampleRow>, "extra" | "children">) {
  const [percent, setPercent] = useState(TARGET);
  // Below the target only while running: it starts and ends there.
  const running = percent < TARGET;

  useEffect(() => {
    if (!running) return undefined;

    const timer = setInterval(() => {
      setPercent((current) => Math.min(current + 1, TARGET));
    }, DURATION / TARGET);

    return () => {
      clearInterval(timer);
    };
  }, [running]);

  return (
    <ExampleRow
      {...row}
      extra={
        <Button
          look="outline"
          size="tiny"
          disabled={running}
          onClick={() => {
            setPercent(0);
          }}
        >
          Animate from 0 to 55
        </Button>
      }
    >
      <ProgressTileExample value={percent / 100} unfinished={running} />
    </ExampleRow>
  );
}
