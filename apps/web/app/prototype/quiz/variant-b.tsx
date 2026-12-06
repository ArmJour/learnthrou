"use client";

// PROTOTYPE ONLY. Variant B: worksheet. Every question on one scrolling page,
// numbered in an exercise-book margin, thin progress bar pinned on top.

import { session } from "./data";
import { Appreciation, DeadlineNote, LargeTextToggle, SubmitCheck } from "./_parts/chrome";
import { QuestionBody } from "./_parts/question";
import type { VariantProps } from "./variant-props";

export const name = "Worksheet";

export function VariantB({ quiz, largeText, toggleLargeText }: VariantProps) {
  if (quiz.phase === "done") return <Appreciation quiz={quiz} />;

  const total = quiz.questions.length;
  const pct = (quiz.answeredCount / total) * 100;

  function goTo(i: number) {
    const el = document.getElementById(`sheet-${i}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.focus({ preventScroll: true });
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b-2 border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-2">
          <p className="font-bold" aria-live="polite">
            {quiz.answeredCount} of {total} answered
          </p>
          <LargeTextToggle on={largeText} onToggle={toggleLargeText} />
        </div>
        <div
          role="progressbar"
          aria-label="Questions answered"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={quiz.answeredCount}
          className="h-1.5 bg-rule"
        >
          <div className="h-full bg-pen transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-8 pb-44">
        <a href="#" className="font-bold text-pen">
          <span aria-hidden className="mr-1">‹</span>Session {session.number}: {session.title}
        </a>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight text-balance">{session.quizTitle}</h1>
        <p className="mt-3 text-lg">
          {total} questions. Answer them in any order, then submit at the bottom.
        </p>
        <DeadlineNote late={quiz.late} className="mt-2" />

        <ol className="mt-10">
          {quiz.questions.map((q, i) => (
            <li
              key={q.id}
              id={`sheet-${i}`}
              tabIndex={-1}
              className="grid scroll-mt-24 grid-cols-[2.5rem_1fr] gap-x-3 border-t-2 border-rule py-8 outline-none first:border-t-0 first:pt-0"
            >
              <div className="border-r-2 border-hl-pink pr-2 text-right">
                <span
                  className={`inline-grid size-8 place-items-center rounded-full text-lg font-extrabold ${
                    quiz.isAnswered(q) ? "bg-hl" : ""
                  }`}
                >
                  {i + 1}
                </span>
                <span className="sr-only">{quiz.isAnswered(q) ? "Answered" : "Not answered yet"}</span>
              </div>
              <div className="min-w-0">
                <QuestionBody q={q} value={quiz.answers[q.id] ?? ""} onChange={(v) => quiz.setAnswer(q.id, v)} />
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 border-t-2 border-ink pt-8">
          <p className="text-lg font-bold">
            {quiz.blanks.length === 0
              ? "All questions answered."
              : `${quiz.blanks.length} still blank. You can submit anyway.`}
          </p>
          <button
            type="button"
            onClick={quiz.check}
            className="mt-4 min-h-13 w-full rounded-full bg-pen px-6 text-lg font-extrabold text-white sm:w-auto"
          >
            Submit answers
          </button>
        </div>
      </main>

      <SubmitCheck quiz={quiz} goTo={goTo} />
    </div>
  );
}
