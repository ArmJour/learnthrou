"use client";

// PROTOTYPE ONLY. In-memory quiz state shared by every variant, so flipping
// variants keeps your answers. Nothing is saved or sent anywhere.

import { useMemo, useState } from "react";
import { appreciation, quizFor, type Question } from "../data";

export type Phase = "answering" | "checking" | "done";

export type Result = { message: string; at: Date; first: boolean; late: boolean };

export function useQuiz(late: boolean) {
  const questions = useMemo(() => quizFor(20261212), []);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>("answering");
  const [result, setResult] = useState<Result | null>(null);
  const [submissions, setSubmissions] = useState(0);

  const isAnswered = (q: Question) => (answers[q.id] ?? "").trim().length > 0;
  const blanks = questions.filter((q) => !isAnswered(q));

  return {
    questions,
    answers,
    phase,
    result,
    late,
    blanks,
    answeredCount: questions.length - blanks.length,
    isAnswered,
    setAnswer: (id: string, value: string) => setAnswers((a) => ({ ...a, [id]: value })),
    check: () => setPhase("checking"),
    keepAnswering: () => setPhase("answering"),
    submit: () => {
      setResult({
        message: appreciation[Math.floor(Math.random() * appreciation.length)],
        at: new Date(),
        first: submissions === 0,
        late,
      });
      setSubmissions((n) => n + 1);
      setPhase("done");
    },
    retake: () => {
      setAnswers({});
      setResult(null);
      setPhase("answering");
      window.scrollTo({ top: 0 });
    },
  };
}

export type Quiz = ReturnType<typeof useQuiz>;

export function questionLabel(q: Question) {
  return q.kind === "mc" ? "Multiple choice" : "Essay";
}
