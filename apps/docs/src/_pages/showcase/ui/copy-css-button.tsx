"use client";

import type { ReactElement } from "react";
import { CopyButton } from "./copy-button";

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);

  if (!response.ok) throw new Error(`${url}: ${String(response.status)}`);

  return response.text();
}

/** Puts the CSS file on the clipboard. The file is fetched on click, not inlined in the page. */
export function CopyCssButton({ url }: { url: string }): ReactElement {
  return <CopyButton label="Copy CSS" text={() => fetchText(url)} />;
}
