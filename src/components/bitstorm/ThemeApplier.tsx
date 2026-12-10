"use client";

import { useEffect } from "react";
import { usePracticeStore } from "@/store/practiceStore";

type ThemePreference = "system" | "light" | "dark";

/** Applies the persisted theme preference, following the OS in system mode. */
export function ThemeApplier() {
  const theme = usePracticeStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const preference: ThemePreference =
      theme === "light" || theme === "dark" ? theme : "system";

    const apply = () => {
      const dark = preference === "dark" || (preference === "system" && media.matches);
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
      root.dataset.theme = dark ? "dark" : "light";
    };

    apply();
    if (preference !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  return null;
}
