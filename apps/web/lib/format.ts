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
