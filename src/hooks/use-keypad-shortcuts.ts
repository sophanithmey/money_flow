"use client";

import { useEffect } from "react";
import type { PadKey } from "@/lib/amount-input";

/** Lets desktop users type amounts; ignored while a text field has focus. */
export function useKeypadShortcuts(press: (key: PadKey) => void) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) press(e.key as PadKey);
      else if (e.key === "." || e.key === ",") press(".");
      else if (e.key === "Backspace") press("backspace");
      else if (e.key === "Escape") press("clear");
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [press]);
}
