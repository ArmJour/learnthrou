"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { LargeTextToggle } from "@/components/large-text";
import type { QuizForStudent } from "@/lib/quiz";
import { formatDeadline } from "@/lib/format";
import { submitQuiz, type Answers } from "./actions";
import { Appreciation } from "./appreciation";
import { Question } from "./question";

type Props = {
  quiz: QuizForStudent;
  sessionHref: string;
  sessionLabel: string;
  /** Scopes the saved draft to this person on a shared phone. */
  draftKey: string;
};

type Done = { first: boolean; submittedAt: string; isLate: boolean };

const sentFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

export function Worksheet({ quiz, sessionHref, sessionLabel, draftKey }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [restored, setRestored] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [firstSubmission, setFirstSubmission] = useState(quiz.firstSubmission);
  const [pending, startTransition] = useTransition();

  // Unsent answers live on this device until submitted (6 Dec decision).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? "{}") as Record<string, string>;
      const known = new Set(quiz.questions.map((q) => q.id));
      setAnswers(Object.fromEntries(Object.entries(saved).filter(([id, v]) => known.has(id) && typeof v === "string")));
    } catch {
      // Nothing saved, or storage is unavailable.
    }
    setRestored(true);
  }, [draftKey, quiz.questions]);

  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(answers));
    } catch {
      // Storage full or private browsing: answers still live in memory.
    }
  }, [answers, draftKey, restored]);

  if (done) {
    return (
      <Appreciation
        {...done}
        sessionHref={sessionHref}
        onRetake={() => {
          setAnswers({});
          setDone(null);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  const total = quiz.questions.length;
  const isAnswered = (id: string) => (answers[id] ?? "").trim().length > 0;
  const blanks = quiz.questions.filter((q) => !isAnswered(q.id));
  const answeredCount = total - blanks.length;

  function goTo(index: number) {
    setChecking(false);
    const el = document.getElementById(`question-${index + 1}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.focus({ preventScroll: true });
  }

  function send() {
    setError(null);
    const payload: Answers = {};
    for (const q of quiz.questions) {
      const v = (answers[q.id] ?? "").trim();
      if (!v) continue;
      payload[q.id] = q.kind === "mc" ? { option_id: v } : { essay_text: answers[q.id] };
    }
    startTransition(async () => {
      const result = await submitQuiz(quiz.id, payload);
      if (!result.ok) {
        setError(`${result.error} Your answers are still saved on this phone.`);
        return;
      }
      try {
        localStorage.removeItem(draftKey);
      } catch {}
      setChecking(false);
      if (result.first) setFirstSubmission({ submittedAt: result.submittedAt, isLate: result.isLate });
      setDone({ first: result.first, submittedAt: result.submittedAt, isLate: result.isLate });
    });
  }

  return (
    <div data-worksheet>
      <div className="sticky top-0 z-10 border-b-2 border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-2">
          <p className="font-bold" aria-live="polite">
            {answeredCount} of {total} answered
          </p>
          <LargeTextToggle />
        </div>
        <div
          role="progressbar"
          aria-label="Questions answered"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answeredCount}
          className="h-1.5 bg-rule"
        >
          <div
            className="h-full bg-pen transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${total ? (answeredCount / total) * 100 : 0}%` }}
          />
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
        <Link href={sessionHref} className="inline-flex min-h-11 items-center font-bold text-pen">
          <span aria-hidden className="mr-1">‹</span>
          {sessionLabel}
        </Link>
        <h1 className="mt-2 text-4xl font-extrabold leading-tight text-balance">{quiz.title}</h1>

        {firstSubmission ? (
          <p className="mt-4 rounded-lg border-2 border-line bg-white px-4 py-3 text-lg">
            You already submitted this quiz on {sentFormat.format(new Date(firstSubmission.submittedAt))}. This round
            is practice: your teacher only sees your first submission.
          </p>
        ) : (
          <>
            <p className="mt-3 text-lg">
              {total} questions. Answer them in any order, then submit at the bottom. Your answers save on this phone
              as you go.
            </p>
            {quiz.isPastDeadline ? (
              <p className="mt-3 rounded-lg border-2 border-line bg-white px-4 py-3 text-lg">
                The deadline has passed. You can still submit, and it will be marked late.
              </p>
            ) : (
              <p className="mt-2 text-ink-soft">Due {formatDeadline(quiz.deadline)}</p>
            )}
          </>
        )}

        <ol className="mt-10">
          {quiz.questions.map((q, i) => (
            <li
              key={q.id}
              id={`question-${i + 1}`}
              tabIndex={-1}
              className="grid scroll-mt-20 grid-cols-[2.5rem_1fr] gap-x-3 border-t-2 border-rule py-8 outline-none first:border-t-0 first:pt-0"
            >
              {/* Exercise-book margin: the question number, highlighted once answered. */}
              <div className="border-r-2 border-hl-pink pr-2 text-right">
                <span
                  className={`inline-grid size-8 place-items-center rounded-full text-lg font-extrabold ${
                    isAnswered(q.id) ? "bg-hl" : ""
                  }`}
                >
                  {i + 1}
                </span>
                <span className="sr-only">{isAnswered(q.id) ? "Answered" : "Not answered yet"}</span>
              </div>
              <div className="min-w-0">
                <Question
                  q={q}
                  value={answers[q.id] ?? ""}
                  onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                />
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 border-t-2 border-ink pt-8">
          <p className="text-lg font-bold">
            {blanks.length === 0 ? "All questions answered." : `${blanks.length} still blank. You can submit anyway.`}
          </p>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setChecking(true);
            }}
            className="mt-4 min-h-13 w-full rounded-full bg-pen px-6 text-lg font-extrabold text-white sm:w-auto"
          >
            Submit answers
          </button>
        </div>
      </main>

      <SubmitCheck
        open={checking}
        blanks={blanks.map((q) => ({ index: quiz.questions.indexOf(q), prompt: q.prompt }))}
        practice={Boolean(firstSubmission)}
        pending={pending}
        error={error}
        onSubmit={send}
        onCancel={() => setChecking(false)}
        onGoTo={goTo}
      />
    </div>
  );
}

function SubmitCheck({
  open,
  blanks,
  practice,
  pending,
  error,
  onSubmit,
  onCancel,
  onGoTo,
}: {
  open: boolean;
  blanks: { index: number; prompt: string }[];
  practice: boolean;
  pending: boolean;
  error: string | null;
  onSubmit: () => void;
  onCancel: () => void;
  onGoTo: (index: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => open && !pending && onCancel()}
      onCancel={(e) => pending && e.preventDefault()}
      aria-labelledby="submit-check-title"
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-none rounded-t-3xl bg-paper p-0 text-ink backdrop:bg-ink/50 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="px-5 pt-6 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
        <h2 id="submit-check-title" className="text-2xl font-extrabold">
          {blanks.length === 0
            ? "Submit your answers?"
            : `${blanks.length} ${blanks.length === 1 ? "question is" : "questions are"} still blank`}
        </h2>

        <p className="mt-2 text-ink-soft">
          {blanks.length > 0
            ? "You can still submit. Blank answers are sent empty."
            : practice
              ? "This is practice, so nothing new reaches your teacher."
              : "You can practise again afterwards, but your teacher only sees this first submission."}
        </p>

        {blanks.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {blanks.map((b) => (
              <li key={b.index}>
                <button
                  type="button"
                  onClick={() => onGoTo(b.index)}
                  className="flex min-h-12 w-full items-center gap-3 rounded-xl border-2 border-line bg-white px-4 text-left"
                >
                  <span className="shrink-0 whitespace-nowrap font-bold">Question {b.index + 1}</span>
                  <span className="truncate text-ink-soft">{b.prompt}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-lg border-2 border-ink border-l-8 border-l-hl-pink bg-white px-4 py-3">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={onSubmit}
            disabled={pending}
            className="min-h-13 rounded-full bg-pen px-6 text-lg font-extrabold text-white disabled:opacity-60"
          >
            {pending ? "Sending…" : blanks.length === 0 ? "Submit" : "Submit anyway"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="min-h-12 rounded-full px-6 font-bold text-pen disabled:opacity-60"
          >
            Keep answering
          </button>
        </div>
      </div>
    </dialog>
  );
}
