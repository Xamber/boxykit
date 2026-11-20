import "boxykit/css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { THEME_SCRIPT } from "@/_pages/showcase";

export const metadata: Metadata = {
  title: { default: "Boxykit", template: "%s · Boxykit" },
  description: "A small, flat UI kit: plain CSS with an optional React layer.",
  icons: { icon: { url: "/logo.svg", type: "image/svg+xml" } },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
