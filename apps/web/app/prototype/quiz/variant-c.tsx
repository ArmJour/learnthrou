"use client";

// PROTOTYPE ONLY. Variant C: trail. A winding path of stops; tapping a stop
// opens that question in a bottom sheet. Finished stops fill with highlighter.
// The trail draws itself once on load: the single orchestrated motion moment.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { session } from "./data";
import { Appreciation, DeadlineNote, LargeTextToggle, SubmitCheck } from "./_parts/chrome";
import { QuestionBody } from "./_parts/question";
import { questionLabel } from "./_parts/quiz-state";
import type { VariantProps } from "./variant-props";

export const name = "Trail";

const XS = [22, 64, 30, 72]; // % across, repeating, so the path winds

export function VariantC({ quiz, largeText, toggleLargeText }: VariantProps) {
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const stopRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastOpened = useRef<number | null>(null);

  // Return focus to the stop that opened the sheet.
  useEffect(() => {
    if (open === null && lastOpened.current !== null) {
      stopRefs.current[lastOpened.current]?.focus();
    }
    if (open !== null) lastOpened.current = open;
  }, [open]);

  if (quiz.phase === "done") return <Appreciation quiz={quiz} />;

  const total = quiz.questions.length;
  const stops = total + 1; // last stop is the finish
  const xs = Array.from({ length: stops }, (_, i) => (i === total ? 50 : XS[i % XS.length]));
  const rowH = 100 / stops;
  const ys = xs.map((_, i) => rowH * i + rowH / 2);
  const d = xs
    .map((x, i) => {
      if (i === 0) return `M ${x} ${ys[i]}`;
      const midY = (ys[i - 1] + ys[i]) / 2;
      return `C ${xs[i - 1]} ${midY}, ${x} ${midY}, ${x} ${ys[i]}`;
    })
    .join(" ");

  return (
    <div className="min-h-dvh">
      <header className="flex items-center justify-between gap-3 px-4 pt-3">
        <a href="#" className="flex min-h-11 items-center font-bold text-pen">
          <span aria-hidden className="mr-1">‹</span>Session {session.number}
        </a>
        <LargeTextToggle on={largeText} onToggle={toggleLargeText} />
      </header>

      <main className="mx-auto max-w-md px-5 pt-4 pb-44">
        <h1 className="text-4xl font-extrabold leading-tight text-balance">{session.quizTitle}</h1>
        <DeadlineNote late={quiz.late} className="mt-2" />
        <p className="mt-3 text-lg">
          Tap a stop to answer it. Go in any order. When you are ready, tap the finish.
        </p>
        <p className="mt-1 font-bold" aria-live="polite">
          {quiz.answeredCount} of {total} answered
        </p>

        <div className="relative mt-6" style={{ height: `${stops * 6}rem` }}>
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <motion.path
              d={d}
              fill="none"
              stroke="var(--color-rule)"
              strokeWidth={10}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
          </svg>

          <ol>
            {xs.map((x, i) => {
              const finish = i === total;
              const q = quiz.questions[i];
              const answered = !finish && quiz.isAnswered(q);
              const labelLeft = x > 50;
              return (
                <li
                  key={finish ? "finish" : q.id}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center"
                  style={{ left: `${x}%`, top: `${ys[i]}%` }}
                >
                  <motion.button
                    ref={(el) => {
                      stopRefs.current[i] = el;
                    }}
                    type="button"
                    onClick={() => (finish ? quiz.check() : setOpen(i))}
                    initial={reduce ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: reduce ? 0 : 0.15 + i * 0.09, type: "spring", stiffness: 400, damping: 22 }}
                    aria-label={
                      finish
                        ? "Finish and submit"
                        : `Question ${i + 1}, ${questionLabel(q)}${answered ? ", answered" : ""}`
                    }
                    className={`grid shrink-0 place-items-center rounded-full border-[3px] font-extrabold ${
                      finish
                        ? "size-16 border-pen bg-pen text-white"
                        : answered
                          ? "size-14 border-ink bg-hl text-xl"
                          : "size-14 border-ink bg-white text-xl"
                    }`}
                  >
                    {finish ? (
                      <svg aria-hidden viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </motion.button>
                  <span
                    aria-hidden
                    className={`absolute top-1/2 w-32 -translate-y-1/2 text-sm leading-tight ${
                      labelLeft ? "right-full mr-3 text-right" : "left-full ml-3"
                    } ${finish ? "font-extrabold text-pen" : "text-ink-soft"}`}
                  >
                    {finish ? "Finish" : questionLabel(q)}
                    {answered && <span className="block font-bold text-ink">Answered</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </main>

      <QuestionSheet
        index={open}
        quiz={quiz}
        onClose={() => setOpen(null)}
        onMove={(i) => setOpen(i)}
      />

      <SubmitCheck quiz={quiz} goTo={(i) => setOpen(i)} />
    </div>
  );
}

function QuestionSheet({
  index,
  quiz,
  onClose,
  onMove,
}: {
  index: number | null;
  quiz: VariantProps["quiz"];
  onClose: () => void;
  onMove: (i: number) => void;
}) {
  const reduce = useReducedMotion();
  const titleRef = useRef<HTMLDivElement>(null);
  const total = quiz.questions.length;

  useEffect(() => {
    if (index === null) return;
    titleRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, onClose]);

  return (
    <AnimatePresence>
      {index !== null && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-30 bg-ink/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${quiz.questions[index].id}-prompt`}
            className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[88dvh] max-w-xl flex-col rounded-t-3xl bg-paper"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
          >
            <div className="flex items-center justify-between px-5 pt-3">
              <span aria-hidden className="mx-auto h-1.5 w-12 rounded-full bg-rule" />
            </div>
            <div className="flex items-center justify-between px-5 pt-1">
              <p className="font-bold text-ink-soft">
                Stop {index + 1} of {total}
              </p>
              <button type="button" onClick={onClose} className="min-h-11 rounded-full px-3 font-bold text-pen">
                Close
              </button>
            </div>

            <div ref={titleRef} tabIndex={-1} className="overflow-y-auto px-5 pt-2 pb-6 outline-none">
              <QuestionBody
                key={quiz.questions[index].id}
                q={quiz.questions[index]}
                value={quiz.answers[quiz.questions[index].id] ?? ""}
                onChange={(v) => quiz.setAnswer(quiz.questions[index].id, v)}
              />
            </div>

            <div className="flex gap-3 border-t-2 border-rule px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
              <button
                type="button"
                onClick={() => onMove(index - 1)}
                disabled={index === 0}
                className="min-h-13 flex-1 basis-0 rounded-full border-2 border-ink px-4 text-lg font-extrabold disabled:border-line disabled:text-ink-soft"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => (index === total - 1 ? onClose() : onMove(index + 1))}
                className="min-h-13 flex-1 basis-0 rounded-full border-2 border-transparent bg-pen px-4 text-lg font-extrabold text-white"
              >
                {index === total - 1 ? "To the trail" : "Next stop"}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
