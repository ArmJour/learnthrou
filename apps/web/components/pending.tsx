"use client";

import { useLinkStatus } from "next/link";

/**
 * Put inside a <Link>. While the next page is on its way, the whole link
 * pulses (see `.busy` in globals.css). Takes no space, so nothing shifts.
 */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden data-link-pending /> : null;
}
