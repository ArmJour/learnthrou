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
        className={`min-h-12 rounded-lg border-2 border-line bg-white px-3 text-lg text-ink focus:border-pen focus:outline-none ${className ?? ""}`}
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
        className="min-h-24 rounded-lg border-2 border-line bg-white px-3 py-2 text-lg text-ink [field-sizing:content] focus:border-pen focus:outline-none"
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
    <p role="alert" className="rounded-lg border-2 border-ink border-l-8 border-l-hl-pink bg-white px-4 py-3 text-lg">
      {message}
    </p>
  );
}

export const primaryButton =
  "min-h-13 w-full rounded-full bg-pen px-6 text-lg font-extrabold text-white disabled:opacity-60";
/** Buttons that sit beside other content, not full width. */
export const smallButton =
  "inline-flex min-h-11 items-center justify-center rounded-full border-2 border-ink px-4 font-bold disabled:opacity-60";
export const smallPrimaryButton =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-pen px-6 text-lg font-extrabold text-white disabled:opacity-60";
export const secondaryButton =
  "min-h-13 w-full rounded-full border-2 border-ink px-6 text-lg font-extrabold disabled:opacity-60";
