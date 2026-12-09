import type { CSSProperties } from "react";

// Each session keeps one pastel colour and one tilt wherever its number sticker appears.
const COLOURS = ["mint", "lilac", "butter", "sky", "blush"] as const;
const TILTS = [-3, 2, -2, 3, -1];

/** Style for a `.num-sticker`, picked by a 1-based number (session position or question number). */
export function stickerStyle(n: number): CSSProperties {
  const i = (((n - 1) % COLOURS.length) + COLOURS.length) % COLOURS.length;
  return {
    "--c": `var(--color-${COLOURS[i]})`,
    "--tilt": `${TILTS[i]}deg`,
  } as CSSProperties;
}
