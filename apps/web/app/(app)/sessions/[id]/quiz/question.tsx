import type { QuizQuestion } from "@/lib/quiz";

type Props = {
  q: QuizQuestion;
  value: string;
  onChange: (value: string) => void;
};

/** One worksheet question. Multiple choice uses native radios so it works before JavaScript loads. */
export function Question({ q, value, onChange }: Props) {
  const promptId = `${q.id}-prompt`;

  if (q.kind === "essay") {
    const hintId = `${q.id}-hint`;
    return (
      <div>
        <label htmlFor={`${q.id}-answer`} id={promptId} className="block font-marker text-2xl font-extrabold leading-snug text-balance">
          {q.prompt}
        </label>
        {q.passage && <Passage text={q.passage} />}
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
          // The box grows with the answer instead of scrolling inside itself.
          // Firefox-based browsers misplace ruled lines in a scrolled text box,
          // and on a phone one scrolling page is easier than a box within it.
          // 15.75em = 7 rows of 2.25em, plus the 2px borders; browsers without field-sizing keep rows={7}.
          className="ruled mt-4 block min-h-[calc(15.75em+4px)] w-full resize-none [field-sizing:content] rounded-2xl border-2 border-ink bg-white px-4 text-lg text-ink placeholder:text-ink-soft/70 focus:border-pen focus:shadow-[4px_4px_0_var(--color-pen)] focus:outline-none"
        />
      </div>
    );
  }

  return (
    <fieldset>
      <legend id={promptId} className="block font-marker text-2xl font-extrabold leading-snug text-balance">
        {q.prompt}
      </legend>
      {q.passage && <Passage text={q.passage} />}
      {q.image && (
        <figure className="mt-4 overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-pop-sm">
          {/* Signed storage URLs change hourly, so next/image caching does not help here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={q.image.url} alt={q.image.alt} className="block h-auto w-full" loading="lazy" />
        </figure>
      )}
      <div className="mt-5 flex flex-col gap-3">
        {q.options.map((o, i) => {
          const checked = value === o.id;
          return (
            <label
              key={o.id}
              className="group flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border-2 border-ink bg-white px-4 py-3 text-lg transition-[translate,box-shadow,background-color] duration-150 hover:bg-[#fafbff] has-[:checked]:-translate-x-px has-[:checked]:-translate-y-px has-[:checked]:bg-butter has-[:checked]:shadow-pop-sm has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-pen motion-reduce:transition-none"
            >
              <input
                type="radio"
                name={q.id}
                value={o.id}
                checked={checked}
                onChange={() => onChange(o.id)}
                className="sr-only"
              />
              {/* A letter box that fills with ink when chosen. */}
              <span
                aria-hidden
                className="grid size-[1.7em] shrink-0 place-items-center rounded-[0.5em] border-2 border-ink bg-white font-marker text-base font-extrabold group-has-[:checked]:bg-ink group-has-[:checked]:text-butter"
              >
                {String.fromCharCode(65 + i)}
              </span>
              <span className="leading-snug">{o.text}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Passage({ text }: { text: string }) {
  return (
    <blockquote className="mt-4 max-w-[65ch] rounded-2xl border-2 border-ink bg-sky px-5 py-4 text-lg leading-relaxed whitespace-pre-line">
      {text}
    </blockquote>
  );
}
