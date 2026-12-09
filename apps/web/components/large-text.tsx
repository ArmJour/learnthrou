"use client";

// FR-28: large text, remembered on this device. The root layout applies the
// saved choice before the first paint so the page does not jump.

import { useSyncExternalStore } from "react";

export const LARGE_TEXT_KEY = "learnthrou:large-text";
const EVENT = "learnthrou:large-text-change";

function read() {
  return document.documentElement.classList.contains("large-text");
}

function subscribe(onChange: () => void) {
  const fromOtherTab = (e: StorageEvent) => {
    if (e.key !== LARGE_TEXT_KEY) return;
    document.documentElement.classList.toggle("large-text", e.newValue === "1");
    onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", fromOtherTab);
  };
}

export function useLargeText() {
  const on = useSyncExternalStore(subscribe, read, () => false);
  const toggle = () => {
    const next = !read();
    document.documentElement.classList.toggle("large-text", next);
    try {
      localStorage.setItem(LARGE_TEXT_KEY, next ? "1" : "0");
    } catch {
      // Private browsing: the choice lasts for this visit only.
    }
    window.dispatchEvent(new Event(EVENT));
  };
  return [on, toggle] as const;
}

export function LargeTextToggle({ onInk = false }: { onInk?: boolean }) {
  const [on, toggle] = useLargeText();
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={toggle}
      className={`flex min-h-11 items-center gap-1 rounded-full border-2 px-3 font-bold ${
        onInk
          ? "border-white text-white focus-visible:outline-white aria-pressed:bg-hl aria-pressed:text-ink"
          : "border-ink bg-white shadow-pop-sm aria-pressed:bg-ink aria-pressed:text-white"
      }`}
    >
      <span aria-hidden className="text-[0.85em]">A</span>
      <span aria-hidden className="text-[1.15em] leading-none">A</span>
      <span className="sr-only">Large text</span>
    </button>
  );
}
