"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { Field, FormError, FormSaved, TextAreaField, smallPrimaryButton } from "@/components/form";
import {
  addMaterial,
  saveClassCode,
  saveQuiz,
  saveSession,
  type FormState,
} from "../actions";

/**
 * Runs a form's Server Function without React's automatic reset, so a mistake
 * never wipes what the teacher typed. Pass reset=true to clear after success.
 */
export function useTeacherForm(action: (prev: FormState, fd: FormData) => Promise<FormState>, reset = false) {
  const [state, dispatch, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (reset && state.saved) ref.current?.reset();
  }, [reset, state]);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, pending, onSubmit, ref };
}

export function SessionForm({
  sessionId,
  defaults,
}: {
  sessionId: string | null;
  defaults: { position: number; title: string; summary: string };
}) {
  const { state, pending, onSubmit, ref } = useTeacherForm(saveSession.bind(null, sessionId));
  return (
    <form ref={ref} onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <FormError message={state.error} />
      <Field
        label="Session number"
        name="position"
        id="session-position"
        type="number"
        inputMode="numeric"
        min={1}
        max={999}
        required
        defaultValue={defaults.position}
        hint="Students see it as “Session 4”. Sessions are listed in this order."
        className="w-32"
      />
      <Field label="Title" name="title" id="session-title" required maxLength={120} defaultValue={defaults.title} />
      <TextAreaField
        label="Summary"
        name="summary"
        id="session-summary"
        defaultValue={defaults.summary}
        hint="Optional. One or two sentences on what students will learn."
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={smallPrimaryButton}>
          {pending ? "Saving…" : sessionId ? "Save session" : "Create session"}
        </button>
        <FormSaved message={state.saved} />
      </div>
    </form>
  );
}

export function MaterialForm({ sessionId }: { sessionId: string }) {
  const { state, pending, onSubmit, ref } = useTeacherForm(addMaterial.bind(null, sessionId), true);
  return (
    <form ref={ref} onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <FormError message={state.error} />
      <Field label="Slides title" name="title" id="material-title" required maxLength={120} placeholder="Lesson slides" />
      <Field
        label="Link to the slides"
        name="url"
        id="material-url"
        type="url"
        inputMode="url"
        required
        placeholder="https://…"
        hint={
          <>
            Google Slides: <strong>File, Share, Publish to web</strong>, then copy the link. A normal share link also
            works if anyone with the link can view. Canva: <strong>Share, More, Embed</strong>, then copy the smart
            embed link. Genially: <strong>Share</strong>, then copy the link.
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={smallPrimaryButton}>
          {pending ? "Adding…" : "Add slides"}
        </button>
        <FormSaved message={state.saved} />
      </div>
    </form>
  );
}

export function QuizForm({
  sessionId,
  quizId,
  defaults,
}: {
  sessionId: string;
  quizId: string | null;
  defaults: { title: string; deadline: string };
}) {
  const { state, pending, onSubmit, ref } = useTeacherForm(saveQuiz.bind(null, sessionId, quizId));
  return (
    <form ref={ref} onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <FormError message={state.error} />
      <Field label="Quiz title" name="title" id="quiz-title" required maxLength={120} defaultValue={defaults.title} />
      <Field
        label="Deadline"
        name="deadline"
        id="quiz-deadline"
        type="datetime-local"
        required
        defaultValue={defaults.deadline}
        hint="Jakarta time (WIB). Students can still submit after it; their submission is marked late."
        className="w-fit"
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={smallPrimaryButton}>
          {pending ? "Saving…" : quizId ? "Save quiz" : "Create quiz"}
        </button>
        <FormSaved message={state.saved} />
      </div>
    </form>
  );
}

export function ClassCodeForm({ current }: { current: string }) {
  const { state, pending, onSubmit, ref } = useTeacherForm(saveClassCode);
  return (
    <form ref={ref} onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <FormError message={state.error} />
      <Field
        label="Class code"
        name="class_code"
        required
        minLength={4}
        maxLength={40}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        defaultValue={current}
        hint="Students type this when they sign up. Changing it doesn't affect anyone who already has an account."
        className="font-bold tracking-wide uppercase"
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={smallPrimaryButton}>
          {pending ? "Saving…" : "Save class code"}
        </button>
        <FormSaved message={state.saved} />
      </div>
    </form>
  );
}
