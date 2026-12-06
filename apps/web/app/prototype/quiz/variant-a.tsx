"use client";

// PROTOTYPE ONLY. Variant A: card stack. One question per screen, thumb-reach
// Back/Next bar, tappable progress segments.

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { session } from "./data";
import { Appreciation, DeadlineNote, LargeTextToggle, SubmitCheck } from "./_parts/chrome";
import { QuestionBody } from "./_parts/question";
import type { VariantProps } from "./variant-props";

export const name = "Card stack";

export function VariantA({ quiz, largeText, toggleLargeText }: VariantProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduce = useReducedMotion();
  const headingRef = useRef<HTMLDivElement>(null);

  if (quiz.phase === "done") return <Appreciation quiz={quiz} />;

  const total = quiz.questions.length;
  const q = quiz.questions[index];
  const last = index === total - 1;

  function goTo(i: number) {
    setDirection(i >= index ? 1 : -1);
    setIndex(i);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 bg-paper/95 px-4 pt-3 pb-2 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <a href="#" className="flex min-h-11 items-center font-bold text-pen">
            <span aria-hidden className="mr-1">‹</span>Session {session.number}
          </a>
          <p className="font-extrabold" aria-live="polite">
            {index + 1} of {total}
          </p>
          <LargeTextToggle on={largeText} onToggle={toggleLargeText} />
        </div>

        <nav aria-label="Questions" className="mt-2">
          <ol className="flex gap-1">
            {quiz.questions.map((qq, i) => {
              const answered = quiz.isAnswered(qq);
              const current = i === index;
              return (
                <li key={qq.id} className="flex-1">
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={current ? "step" : undefined}
                    aria-label={`Question ${i + 1}${answered ? ", answered" : ""}`}
                    className="flex h-6 w-full items-center"
                  >
                    <span
                      className={`block h-2 w-full rounded-full border-2 ${
                        answered ? "border-ink bg-hl" : "border-line bg-white"
                      } ${current ? "h-3 border-ink" : ""}`}
                    />
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <main className="mx-auto max-w-xl overflow-x-clip px-5 pt-3 pb-44">
        <DeadlineNote late={quiz.late} className="mb-5 text-sm" />

        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={q.id}
            custom={direction}
            initial={reduce ? false : { x: direction * 48, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { x: direction * -48, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          >
            <div ref={headingRef} tabIndex={-1} className="outline-none">
              <QuestionBody
                q={q}
                value={quiz.answers[q.id] ?? ""}
                onChange={(v) => quiz.setAnswer(q.id, v)}
                label={`Question ${index + 1}`}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-rule bg-paper px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
        <div className="mx-auto flex max-w-xl gap-3">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            className="min-h-13 flex-1 basis-0 rounded-full border-2 border-ink px-4 text-lg font-extrabold disabled:border-line disabled:text-ink-soft"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => (last ? quiz.check() : goTo(index + 1))}
            className="min-h-13 flex-1 basis-0 rounded-full border-2 border-transparent bg-pen px-4 text-lg font-extrabold text-white"
          >
            {last ? "Submit" : "Next"}
          </button>
        </div>
      </div>

      <SubmitCheck quiz={quiz} goTo={goTo} />
    </div>
  );
}
