import { ProgressTile } from "boxykit/react";

export function ProgressTileExample({ value = 0.55, unfinished = false }: { value?: number; unfinished?: boolean }) {
  const title = `${String(Math.round(value * 100))}% done`;

  return (
    <>
      <ProgressTile value={value} title={title} unfinished={unfinished} />
      <ProgressTile value={value} title={title} unfinished={unfinished} wide />
    </>
  );
}
