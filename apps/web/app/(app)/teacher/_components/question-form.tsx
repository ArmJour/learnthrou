"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Field, FormError, TextAreaField, smallButton, smallPrimaryButton } from "@/components/form";
import { saveQuestion } from "../actions";
import { useTeacherForm } from "./forms";

type Option = { key: string; id: string | null; text: string };

export type QuestionDefaults = {
  prompt: string;
  passage: string;
  hint: string;
  image: { url: string; alt: string } | null;
  options: { id: string; text: string }[];
  correctIndex: number | null;
};

const LETTERS = "ABCDEF";
const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;

export function QuestionForm({
  sessionId,
  quizId,
  questionId,
  kind,
  defaults,
  answered,
}: {
  sessionId: string;
  quizId: string;
  questionId: string | null;
  kind: "mc" | "essay";
  defaults: QuestionDefaults;
  /** Students already submitted this quiz: removing a chosen option is refused. */
  answered: boolean;
}) {
  const { state, pending, onSubmit, ref } = useTeacherForm(saveQuestion.bind(null, sessionId, quizId, questionId));
  const uid = useId();

  const [options, setOptions] = useState<Option[]>(() =>
    defaults.options.length
      ? defaults.options.map((o) => ({ key: o.id, id: o.id, text: o.text }))
      : Array.from({ length: 4 }, (_, i) => ({ key: `new-${i}`, id: null, text: "" })),
  );
  const [correct, setCorrect] = useState<number | null>(defaults.correctIndex);
  const [removeImage, setRemoveImage] = useState(false);

  const addOption = () =>
    setOptions((list) => [...list, { key: `new-${crypto.randomUUID()}`, id: null, text: "" }]);
  const removeOption = (index: number) => {
    setOptions((list) => list.filter((_, i) => i !== index));
    setCorrect((c) => (c === null || c === index ? null : c > index ? c - 1 : c));
  };

  return (
    <form ref={ref} onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <FormError message={state.error} />

      <TextAreaField label="Question" name="prompt" required defaultValue={defaults.prompt} rows={2} />

      <TextAreaField
        label="Reading passage"
        name="passage"
        defaultValue={defaults.passage}
        hint="Optional. A short text students read before answering."
        rows={3}
      />

      {kind === "essay" && (
        <TextAreaField
          label="Hint"
          name="hint"
          defaultValue={defaults.hint}
          hint="Optional. Shown under the question, for example “Write at least three sentences.”"
          rows={2}
        />
      )}

      {kind === "mc" && (
        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="text-lg font-bold">Options</legend>
          <p className="-mt-1 text-ink-soft">
            Write 2 to 6 options and choose the one correct answer. Students see them in a shuffled order.
          </p>
          {answered && (
            <p className="text-ink-soft">
              Students have already answered. You can fix the wording, but an option someone chose can&apos;t be removed.
            </p>
          )}
          <ol className="flex flex-col gap-3">
            {options.map((o, i) => {
              const textId = `${uid}-option-${o.key}`;
              return (
                <li
                  key={o.key}
                  className="flex flex-col gap-2 rounded-xl border-2 border-line bg-white p-3 has-[:checked]:border-ink"
                >
                  <input type="hidden" name="option_id" value={o.id ?? ""} />
                  <label htmlFor={textId} className="font-bold">
                    Option {LETTERS[i]}
                  </label>
                  <input
                    id={textId}
                    name="option_text"
                    value={o.text}
                    onChange={(e) =>
                      setOptions((list) => list.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))
                    }
                    className="min-h-12 rounded-lg border-2 border-line bg-white px-3 text-lg text-ink focus:border-pen focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold">
                      <input
                        type="radio"
                        name="correct"
                        value={i}
                        checked={correct === i}
                        onChange={() => setCorrect(i)}
                        className="size-5 accent-ink"
                      />
                      <span>
                        <span className="hl" data-on={correct === i}>
                          Correct answer
                        </span>
                        <span className="sr-only"> (option {LETTERS[i]})</span>
                      </span>
                    </label>
                    {options.length > MIN_OPTIONS && (
                      <button
                        type="button"
                        onClick={() => removeOption(i)}
                        className="min-h-11 rounded-full px-3 font-bold text-pen"
                      >
                        Remove<span className="sr-only"> option {LETTERS[i]}</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {options.length < MAX_OPTIONS && (
            <button type="button" onClick={addOption} className={`${smallButton} self-start`}>
              Add an option
            </button>
          )}
        </fieldset>
      )}

      <fieldset className="flex min-w-0 flex-col gap-4">
        <legend className="text-lg font-bold">Picture</legend>
        <p className="-mt-2 text-ink-soft">Optional. JPG, PNG, WebP or GIF, up to 4 MB.</p>
        {defaults.image && !removeImage && (
          <figure className="overflow-hidden rounded-xl border-2 border-ink bg-white">
            {/* Signed storage URLs expire, so next/image caching does not help here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={defaults.image.url} alt={defaults.image.alt} className="block h-auto max-h-80 w-full object-contain" />
          </figure>
        )}
        {defaults.image && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold">
            <input
              type="checkbox"
              name="remove_image"
              checked={removeImage}
              onChange={(e) => setRemoveImage(e.target.checked)}
              className="size-5 accent-ink"
            />
            Remove this picture
          </label>
        )}
        {!removeImage && (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${uid}-image`} className="font-bold">
                {defaults.image ? "Replace with another picture" : "Add a picture"}
              </label>
              <input
                id={`${uid}-image`}
                type="file"
                name="image"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="w-full min-w-0 text-lg file:mr-3 file:min-h-11 file:rounded-full file:border-2 file:border-ink file:bg-white file:px-4 file:font-bold"
              />
            </div>
            <Field
              label="Describe the picture"
              name="image_alt"
              defaultValue={defaults.image?.alt}
              maxLength={300}
              hint="Required with a picture. Screen readers read this to students who can't see it."
            />
          </>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={smallPrimaryButton}>
          {pending ? "Saving…" : "Save question"}
        </button>
        <Link href={`/teacher/sessions/${sessionId}#quiz`} className="inline-flex min-h-11 items-center px-2 font-bold text-pen">
          Cancel
        </Link>
      </div>
    </form>
  );
}
