// The class is in Western Indonesia Time (WIB). Server rendering runs in UTC,
// so every date shown to people names the zone explicitly.
const TZ = "Asia/Jakarta";

const deadlineFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

const shortFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function format(f: Intl.DateTimeFormat, iso: string) {
  const parts = Object.fromEntries(f.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parts.weekday} ${parts.day} ${parts.month}, ${parts.hour}:${parts.minute}`;
}

/** "Saturday 12 December, 23:59" */
export function formatDeadline(iso: string) {
  return format(deadlineFormat, iso);
}

/** "Sat 12 Dec, 23:59", for lists where space is short. */
export function formatShort(iso: string) {
  return format(shortFormat, iso);
}

const inputFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** A stored time as "2026-12-12T23:59" in Jakarta time, for <input type="datetime-local">. */
export function toJakartaInput(iso: string) {
  const p = Object.fromEntries(inputFormat.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/**
 * The value of a datetime-local input, read as Jakarta time, as an ISO string.
 * Jakarta is UTC+7 all year (no daylight saving), so the offset is fixed.
 */
export function fromJakartaInput(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+07:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

const dayFormat = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });

/** "Sat 12 Dec", for status stickers. */
export function formatDay(iso: string) {
  const p = Object.fromEntries(dayFormat.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.weekday} ${p.day} ${p.month}`;
}
