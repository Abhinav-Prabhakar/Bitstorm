"use client";

import { useEffect } from "react";
import { usePracticeStore } from "@/store/practiceStore";

/** Applies the persisted theme to <html> after hydration. */
export function ThemeApplier() {
  const theme = usePracticeStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return null;
}
