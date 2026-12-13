"use client";

import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

// FR-16: a random phrase, never tied to correctness, and no score.
const PHRASES = ["Good job!", "Perfect!", "Excellent!", "Well done!", "Great work!", "Nice going!"];

const sentFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
});

type Props = {
  first: boolean;
  submittedAt: string;
  isLate: boolean;
  sessionHref: string;
  onRetake: () => void;
};

export function Appreciation({ first, submittedAt, isLate, sessionHref, onRetake }: Props) {
  const reduce = useReducedMotion();
  const [phrase] = useState(() => PHRASES[Math.floor(Math.random() * PHRASES.length)]);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <main className="mx-auto flex max-w-md flex-col px-6 pt-14 pb-16">
      <motion.div
        initial={reduce ? false : { opacity: 0, rotate: -8, scale: 0.85 }}
        animate={{ opacity: 1, rotate: -3, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="self-center text-center"
      >
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="rounded-[1.75rem] border-3 border-ink bg-butter px-7 py-5 text-6xl leading-none font-extrabold shadow-[6px_6px_0_var(--color-hl-pink)] outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-pen"
        >
          {phrase}
        </h1>
      </motion.div>

      <div className="mt-12 flex flex-col gap-3 text-lg">
        <p className="font-bold">{first ? "Your answers are in." : "Practice round finished."}</p>
        {first ? (
          <>
            <p className="text-ink-soft">
              Sent {sentFormat.format(new Date(submittedAt))}
              {isLate ? ", after the deadline, so it is marked late." : "."}
            </p>
            <p className="text-ink-soft">
              Your teacher will read your answers. You can take the quiz again to practise; only this first
              submission counts.
            </p>
          </>
        ) : (
          <p className="text-ink-soft">
            This was practice, so nothing new was sent. Your teacher sees the answers you first submitted on{" "}
            {sentFormat.format(new Date(submittedAt))}.
          </p>
        )}
      </div>

      <div className="mt-10 flex flex-col gap-2">
        <Link
          href={sessionHref}
          className="pop grid min-h-13 place-items-center rounded-full border-2 border-ink bg-pen px-6 text-lg font-extrabold text-white"
        >
          Back to the session
          <LinkPending />
        </Link>
        <button type="button" onClick={onRetake} className="mt-1 min-h-12 rounded-full px-6 font-bold text-pen underline-offset-4 hover:underline">
          Practise again
        </button>
      </div>
    </main>
  );
}
