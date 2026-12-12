"use client";

import { useState } from "react";
import { Question } from "@/app/(app)/sessions/[id]/quiz/question";
import type { QuizQuestion } from "@/lib/quiz";
import { stickerStyle } from "@/lib/stickers";

// Written for this page. Never copy a real Quiz question here: anyone can see it.
const SAMPLE: QuizQuestion = {
  id: "sample",
  kind: "mc",
  prompt: "Which sentence describes a place?",
  passage: null,
  image: null,
  options: [
    { id: "sample-a", text: "The beach is quiet, and the sand is white." },
    { id: "sample-b", text: "Wash the rice, then boil the water." },
    { id: "sample-c", text: "Yesterday we missed the last bus home." },
  ],
};

/** A worksheet question visitors can try before logging in. Nothing is sent or saved. */
export function SampleQuestion() {
  const [value, setValue] = useState("");
  return (
    <div className="mx-auto w-full max-w-xl">
      <h2 id="sample-heading" className="text-4xl leading-tight font-extrabold text-balance">
        Read the slides, then take the quiz.
      </h2>
      <p className="mt-3 text-lg">Here is what a question looks like. Go on, pick an answer.</p>
      <div className="mt-8 rounded-3xl border-2 border-ink bg-paper p-7 shadow-[6px_6px_0_var(--color-hl-pink)]">
        <span
          aria-hidden
          className="num-sticker mb-5 size-14 text-[2.1rem]"
          style={value ? stickerStyle(1) : ({ ...stickerStyle(1), "--c": "white" } as React.CSSProperties)}
        >
          1
        </span>
        <Question q={SAMPLE} value={value} onChange={setValue} />
        {/* Like the real quiz, it never says whether the answer is right. */}
        <p role="status" className="mt-5 min-h-7 text-lg font-bold">
          {value && "That's it! You can change your answer until you submit."}
        </p>
      </div>
    </div>
  );
}
