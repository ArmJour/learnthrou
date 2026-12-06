"use client";

// PROTOTYPE ONLY. Floating bar for flipping between UI variants via ?variant=.
// Never renders in production builds.

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  variants: { key: string; name: string }[];
  current: string;
};

export function PrototypeSwitcher({ variants, current }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const index = Math.max(
    0,
    variants.findIndex((v) => v.key === current),
  );

  const go = useCallback(
    (step: number) => {
      const next = variants[(index + step + variants.length) % variants.length];
      const params = new URLSearchParams(searchParams.toString());
      params.set("variant", next.key);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [index, variants, searchParams, pathname, router],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable]") || t.isContentEditable)) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (process.env.NODE_ENV === "production") return null;

  const v = variants[index];

  return (
    <div
      role="toolbar"
      aria-label="Prototype variant switcher"
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] left-1/2 z-[100] flex -translate-x-1/2 items-center gap-1 rounded-full bg-black px-1.5 py-1.5 text-[13px] text-white shadow-[0_6px_24px_rgba(0,0,0,0.35)] ring-2 ring-white"
      style={{ fontFamily: "ui-monospace, monospace" }}
    >
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous variant"
        className="grid size-8 place-items-center rounded-full hover:bg-white/15"
      >
        ‹
      </button>
      <span className="whitespace-nowrap px-2" aria-live="polite">
        {v.key} ({v.name})
      </span>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next variant"
        className="grid size-8 place-items-center rounded-full hover:bg-white/15"
      >
        ›
      </button>
    </div>
  );
}
