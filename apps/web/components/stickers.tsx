import { formatDay } from "@/lib/format";
import { stickerStyle } from "@/lib/stickers";

/** A session or question number on a tilted pastel sticker. Decorative: say the number in the text too. */
export function NumSticker({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={`num-sticker ${className}`} style={stickerStyle(n)}>
      {n}
    </span>
  );
}

export type QuizStatus = { kind: "done" } | { kind: "late" } | { kind: "due"; deadline: string } | { kind: "overdue"; deadline: string };

/** Work out a student's quiz status from their submission (if any) and the deadline. */
export function quizStatus(deadline: string, submittedLate: boolean | undefined, now = Date.now()): QuizStatus {
  if (submittedLate === false) return { kind: "done" };
  if (submittedLate === true) return { kind: "late" };
  return new Date(deadline).getTime() < now ? { kind: "overdue", deadline } : { kind: "due", deadline };
}

/** A die-cut status sticker. The visible words are short; screen readers hear the full status. */
export function StatusSticker({ status, className = "" }: { status: QuizStatus; className?: string }) {
  const s =
    status.kind === "done"
      ? { look: "bg-hl-mint", text: "Done!", full: "Quiz submitted" }
      : status.kind === "late"
        ? { look: "bg-hl-pink rotate-2", text: "Late, but in", full: "Quiz submitted after the deadline" }
        : status.kind === "due"
          ? { look: "bg-hl", text: `Due ${formatDay(status.deadline)}`, full: `Quiz due ${formatDay(status.deadline)}` }
          : {
              look: "bg-white",
              text: `Was due ${formatDay(status.deadline)}`,
              full: `Quiz was due ${formatDay(status.deadline)}, not submitted yet`,
            };
  return (
    <span className={`tag ${s.look} ${className}`}>
      <span aria-hidden>{s.text}</span>
      <span className="sr-only">{s.full}</span>
    </span>
  );
}
