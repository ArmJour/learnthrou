"use client";

// PROTOTYPE ONLY. Small pieces every variant needs: large text toggle,
// deadline note, the pre-submit check and the appreciation note.

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { session } from "../data";
import type { Quiz } from "./quiz-state";

export function LargeTextToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className="flex min-h-11 items-center gap-1.5 rounded-full border-2 border-line px-3 font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
    >
      <span aria-hidden className="text-[0.85em]">A</span>
      <span aria-hidden className="text-[1.15em] leading-none">A</span>
      <span className="sr-only">Large text</span>
    </button>
  );
}

export function DeadlineNote({ late, className = "" }: { late: boolean; className?: string }) {
  if (!late) {
    return <p className={`text-ink-soft ${className}`}>Due {session.deadline}</p>;
  }
  return (
    <p className={`rounded-lg border-2 border-line bg-white px-3 py-2 ${className}`}>
      The deadline has passed. You can still submit, and it will be marked late.
    </p>
  );
}

/** Confirm before submitting; lists blank questions with a way back to each. */
export function SubmitCheck({
  quiz,
  goTo,
}: {
  quiz: Quiz;
  goTo: (questionIndex: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = quiz.phase === "checking";

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const blanks = quiz.blanks;

  return (
    <dialog
      ref={ref}
      onClose={() => quiz.phase === "checking" && quiz.keepAnswering()}
      aria-labelledby="submit-check-title"
      className="m-0 mt-auto w-full max-w-none rounded-t-3xl bg-paper p-0 text-ink backdrop:bg-ink/50 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="px-5 pt-6 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
        <h2 id="submit-check-title" className="text-2xl font-extrabold">
          {blanks.length === 0
            ? "Submit your answers?"
            : `${blanks.length} ${blanks.length === 1 ? "question is" : "questions are"} still blank`}
        </h2>

        {blanks.length === 0 ? (
          <p className="mt-2 text-ink-soft">
            You can retake the quiz afterwards, but your teacher only sees your first submission.
          </p>
        ) : (
          <>
            <p className="mt-2 text-ink-soft">You can still submit. Blank answers are sent empty.</p>
            <ul className="mt-4 flex flex-col gap-2">
              {blanks.map((q) => {
                const i = quiz.questions.indexOf(q);
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => {
                        quiz.keepAnswering();
                        goTo(i);
                      }}
                      className="flex min-h-12 w-full items-center gap-3 rounded-xl border-2 border-line bg-white px-4 text-left"
                    >
                      <span className="shrink-0 whitespace-nowrap font-bold">Question {i + 1}</span>
                      <span className="truncate text-ink-soft">{q.prompt}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={quiz.submit}
            className="min-h-13 rounded-full bg-pen px-6 text-lg font-extrabold text-white"
          >
            {blanks.length === 0 ? "Submit" : "Submit anyway"}
          </button>
          <button
            type="button"
            onClick={quiz.keepAnswering}
            className="min-h-12 rounded-full px-6 font-bold text-pen"
          >
            Keep answering
          </button>
        </div>
      </div>
    </dialog>
  );
}

const time = new Intl.DateTimeFormat("en-GB", { weekday: "long", hour: "2-digit", minute: "2-digit" });

/** FR-16: random appreciation, written like a teacher's pen note. No score. */
export function Appreciation({ quiz }: { quiz: Quiz }) {
  const reduce = useReducedMotion();
  const r = quiz.result;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  if (!r) return null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-16 pb-36">
      <motion.div
        initial={reduce ? false : { opacity: 0, rotate: -8, scale: 0.85 }}
        animate={{ opacity: 1, rotate: -3, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="self-center text-center"
      >
        <h1 ref={headingRef} tabIndex={-1} className="font-pen text-7xl font-bold leading-none outline-none">
          <span className="hl hl-pink" data-on="true">
            {r.message}
          </span>
        </h1>
      </motion.div>

      <div className="mt-12 flex flex-col gap-3 text-lg">
        <p className="font-bold">Your answers are in.</p>
        <p className="text-ink-soft">
          Sent {time.format(r.at)}
          {r.late ? ", after the deadline, so it is marked late." : "."}
        </p>
        <p className="text-ink-soft">
          {r.first
            ? "Your teacher will read your answers. You can retake the quiz to practise; only this first submission counts."
            : "This was a practice retake. Your teacher sees your first submission only."}
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-2">
        <button
          type="button"
          onClick={quiz.retake}
          className="min-h-13 rounded-full border-2 border-ink px-6 text-lg font-extrabold"
        >
          Retake quiz
        </button>
        <a href="#" className="grid min-h-12 place-items-center rounded-full px-6 font-bold text-pen">
          Back to {session.title}
        </a>
      </div>
    </main>
  );
}
