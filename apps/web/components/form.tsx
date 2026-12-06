import type { InputHTMLAttributes, ReactNode } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function Field({ label, name, hint, id, ...input }: FieldProps) {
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
        className="min-h-12 rounded-lg border-2 border-line bg-white px-3 text-lg text-ink focus:border-pen focus:outline-none"
        {...input}
      />
    </div>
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
export const secondaryButton =
  "min-h-13 w-full rounded-full border-2 border-ink px-6 text-lg font-extrabold disabled:opacity-60";
