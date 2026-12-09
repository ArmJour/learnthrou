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
        <label htmlFor={`${q.id}-answer`} id={promptId} className="block text-xl font-extrabold leading-snug text-balance">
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
          className="ruled mt-4 block min-h-[calc(15.75em+4px)] w-full resize-none [field-sizing:content] rounded-lg border-2 border-line bg-white px-3 text-lg text-ink placeholder:text-ink-soft/70 focus:border-pen focus:outline-none"
        />
      </div>
    );
  }

  return (
    <fieldset>
      <legend id={promptId} className="block text-xl font-extrabold leading-snug text-balance">
        {q.prompt}
      </legend>
      {q.passage && <Passage text={q.passage} />}
      {q.image && (
        <figure className="mt-4 overflow-hidden rounded-xl border-2 border-ink bg-white">
          {/* Signed storage URLs change hourly, so next/image caching does not help here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={q.image.url} alt={q.image.alt} className="block h-auto w-full" loading="lazy" />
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

function Passage({ text }: { text: string }) {
  return (
    <blockquote className="mt-4 max-w-[65ch] border-l-4 border-hl pl-4 text-lg leading-relaxed whitespace-pre-line">{text}</blockquote>
  );
}
