"use client";

// PROTOTYPE ONLY. Renders one question's content. Layout belongs to each variant.

import type { Question } from "../data";
import { LakeScene } from "./lake-scene";

type Props = {
  q: Question;
  value: string;
  onChange: (value: string) => void;
  /** Visible heading text above the prompt, e.g. "Question 3". */
  label?: string;
  /** id for the prompt, so a container can point aria-labelledby at it. */
  promptId?: string;
};

export function QuestionBody({ q, value, onChange, label, promptId }: Props) {
  const pid = promptId ?? `${q.id}-prompt`;

  if (q.kind === "essay") {
    const hintId = `${q.id}-hint`;
    return (
      <div>
        {label && <p className="text-sm font-bold text-ink-soft">{label}</p>}
        <label htmlFor={`${q.id}-answer`} id={pid} className="mt-1 block text-xl font-extrabold leading-snug text-balance">
          {q.prompt}
        </label>
        {q.hint && (
          <p id={hintId} className="mt-2 max-w-[65ch] text-ink-soft">
            {q.hint}
          </p>
        )}
        <textarea
          id={`${q.id}-answer`}
          aria-describedby={q.hint ? hintId : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={7}
          placeholder="Start writing here"
          className="ruled mt-4 block w-full resize-y rounded-lg border-2 border-line bg-white px-3 text-lg text-ink placeholder:text-ink-soft/70 focus:border-pen focus:outline-none"
        />
      </div>
    );
  }

  return (
    <fieldset>
      <legend className="contents">
        {label && <span className="block text-sm font-bold text-ink-soft">{label}</span>}
        <span id={pid} className="mt-1 block text-xl font-extrabold leading-snug text-balance">
          {q.prompt}
        </span>
      </legend>

      {q.passage && (
        <blockquote className="mt-4 max-w-[65ch] border-l-4 border-hl pl-4 text-lg leading-relaxed">
          {q.passage}
        </blockquote>
      )}

      {q.image && (
        <figure className="mt-4 overflow-hidden rounded-xl border-2 border-ink">
          <LakeScene alt={q.image.alt} />
        </figure>
      )}

      <div className="mt-5 flex flex-col gap-2.5">
        {q.options.map((o) => {
          const checked = value === o.id;
          return (
            <label
              key={o.id}
              className="group flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border-2 border-line bg-white px-4 py-3 text-lg has-[:checked]:border-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pen"
            >
              <input
                type="radio"
                name={q.id}
                value={o.id}
                checked={checked}
                onChange={() => onChange(o.id)}
                className="sr-only"
              />
              <span
                aria-hidden
                className="mt-[0.2em] grid size-[1.1em] shrink-0 place-items-center rounded-full border-2 border-line group-has-[:checked]:border-ink group-has-[:checked]:bg-ink"
              >
                <span className="size-[0.4em] rounded-full bg-white opacity-0 group-has-[:checked]:opacity-100" />
              </span>
              <span className="leading-snug">
                <span className="hl" data-on={checked}>
                  {o.text}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
