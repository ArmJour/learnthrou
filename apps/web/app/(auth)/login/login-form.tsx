"use client";

import { useActionState } from "react";
import { Field, FormError, primaryButton, secondaryButton } from "@/components/form";
import { logIn, logInAsDemo, type AuthFormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(logIn, {});
  return (
    <form action={action} className="mt-6 flex flex-col gap-5" noValidate>
      <FormError message={state.error} />
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <button type="submit" disabled={pending} className={`${primaryButton} mt-2`}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}

export function DemoButton() {
  const [state, action, pending] = useActionState<AuthFormState>(() => logInAsDemo(), {});
  return (
    <form action={action} className="mt-4 flex flex-col gap-3">
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className={secondaryButton}>
        {pending ? "Opening the demo…" : "Try as a demo student"}
      </button>
    </form>
  );
}
