"use client";

import { useActionState } from "react";
import { Field, FormError, primaryButton } from "@/components/form";
import { signUp } from "../actions";

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="mt-6 flex flex-col gap-5" noValidate>
      <FormError message={state.error} />
      <Field
        label="Full name"
        name="name"
        autoComplete="name"
        maxLength={80}
        required
        hint="Your teacher sees this name next to your answers."
        defaultValue={v.name}
      />
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={v.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="At least 8 characters."
      />
      <Field
        label="Class code"
        name="classCode"
        autoComplete="off"
        autoCapitalize="characters"
        required
        hint="Your teacher gives you this code."
        defaultValue={v.classCode}
      />
      <button type="submit" disabled={pending} className={`${primaryButton} mt-2`}>
        {pending ? "Creating your account…" : "Create account"}
      </button>
    </form>
  );
}
