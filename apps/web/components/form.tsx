import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function Field({ label, name, hint, id, className, ...input }: FieldProps) {
  const fieldId = id ?? name;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-lg font-bold">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="-mt-1 text-ink-soft">
          {hint}
        </p>
      )}
      <input
        id={fieldId}
        name={name}
        aria-describedby={hintId}
        className={`${inputClass} ${className ?? ""}`}
        {...input}
      />
    </div>
  );
}

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function TextAreaField({ label, name, hint, id, ...textarea }: TextAreaFieldProps) {
  const fieldId = id ?? name;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-lg font-bold">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="-mt-1 text-ink-soft">
          {hint}
        </p>
      )}
      <textarea
        id={fieldId}
        name={name}
        aria-describedby={hintId}
        rows={3}
        className={`${inputClass} min-h-24 py-2 [field-sizing:content]`}
        {...textarea}
      />
    </div>
  );
}

/** A calm confirmation after saving, announced to screen readers. */
export function FormSaved({ message }: { message?: string }) {
  return (
    <p role="status" className="text-lg font-bold">
      {message && (
        <span className="hl" data-on="true">
          {message}
        </span>
      )}
    </p>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-2xl border-2 border-ink bg-blush px-4 py-3 text-lg shadow-pop-sm">
      {message}
    </p>
  );
}

/** Text inputs: an ink outline that lifts into a pen-blue sticker shadow while typing. */
export const inputClass =
  "min-h-12 rounded-xl border-2 border-ink bg-white px-3 text-lg text-ink focus:border-pen focus:shadow-[3px_3px_0_var(--color-pen)] focus:outline-none";

export const primaryButton =
  "pop min-h-13 w-full rounded-full border-2 border-ink bg-pen px-6 text-lg font-extrabold text-white disabled:opacity-60";
/** Buttons that sit beside other content, not full width. */
export const smallButton =
  "inline-flex min-h-11 items-center justify-center rounded-full border-2 border-ink bg-white px-4 font-bold shadow-pop-sm disabled:opacity-60";
export const smallPrimaryButton =
  "pop inline-flex min-h-12 items-center justify-center rounded-full border-2 border-ink bg-pen px-6 text-lg font-extrabold text-white disabled:opacity-60";
export const secondaryButton =
  "pop min-h-13 w-full rounded-full border-2 border-ink bg-white px-6 text-lg font-extrabold disabled:opacity-60";
