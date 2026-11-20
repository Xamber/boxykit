// Light or dark: the system's until one is picked; a pick is kept for the next visit.
import { useEffect, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const THEME_KEY = "boxykit-theme";

// Told of a pick in this page; the pick is kept here too, for when storage is blocked.
const listeners = new Set<() => void>();
let picked: Theme | null = null;

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(DARK_QUERY);

  listeners.add(onChange);
  query.addEventListener("change", onChange);

  return () => {
    listeners.delete(onChange);
    query.removeEventListener("change", onChange);
  };
}

function storedTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(THEME_KEY);

    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage blocked: no pick is kept.
  }

  return null;
}

function currentTheme(): Theme {
  const stored = picked ?? storedTheme();

  if (stored) return stored;
  if (window.matchMedia(DARK_QUERY).matches) return "dark";

  return "light";
}

// The static HTML is built without a system; the CSS follows it until hydration.
function serverTheme(): Theme {
  return "light";
}

export function useTheme(): { theme: Theme; pickTheme: (theme: Theme) => void } {
  const theme = useSyncExternalStore(subscribe, currentTheme, serverTheme);

  // A pick kept from the last visit goes on the page once it runs. A script in the head would beat the first
  // paint, but React warns on every <script> a component renders.
  useEffect(() => {
    const stored = storedTheme();

    if (stored) document.documentElement.setAttribute("data-boxy-theme", stored);
  }, []);

  function pickTheme(next: Theme) {
    picked = next;
    document.documentElement.setAttribute("data-boxy-theme", next);

    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the pick lasts until the page is left.
    }

    for (const listener of listeners) listener();
  }

  return { theme, pickTheme };
}
