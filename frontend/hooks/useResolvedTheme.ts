"use client";

import { useEffect, useState } from "react";

/**
 * Tracks the effective theme ("light" | "dark") of the document element.
 *
 * Canvas components read their colours from this instead of poking at
 * document.documentElement during a render/effect, so they actually repaint
 * when the user flips the theme toggle.
 */
export function useResolvedTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.classList.contains("dark") ? "dark" : "light");

    read();

    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);

  return theme;
}
