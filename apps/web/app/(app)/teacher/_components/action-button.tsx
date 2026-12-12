"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormError } from "@/components/form";
import type { FormState } from "../actions";

type Props = {
  /** A Server Function with its arguments already bound. */
  action: () => Promise<FormState>;
  children: React.ReactNode;
  /** Asked before running, for anything that removes content. */
  confirm?: string;
  className?: string;
  /** Spoken name when the visible label is short, for example an arrow. */
  "aria-label"?: string;
};

/** A one-button form for moving or removing things, with its own error message. */
export function ActionButton({ action, children, confirm, className, ...rest }: Props) {
  const [state, run, pending] = useActionState<FormState>(() => action(), {});
  const button = useRef<HTMLButtonElement>(null);
  const hadFocus = useRef(false);

  // Moving an item re-orders the list, which drops keyboard focus. Put it back
  // on this button so keyboard users can press the arrow again.
  useEffect(() => {
    if (!pending && hadFocus.current) {
      hadFocus.current = false;
      button.current?.focus();
    }
  }, [pending]);

  return (
    <form
      action={run}
      onSubmit={(e) => {
        // aria-disabled instead of disabled: a disabled button loses focus.
        if (pending || (confirm && !window.confirm(confirm))) {
          e.preventDefault();
          return;
        }
        hadFocus.current = document.activeElement === button.current;
      }}
      className="contents"
    >
      <button
        ref={button}
        type="submit"
        aria-disabled={pending}
        className={`${className ?? ""} ${pending ? "busy" : ""}`}
        aria-label={rest["aria-label"]}
      >
        {children}
      </button>
      {state.error && (
        <div className="basis-full">
          <FormError message={state.error} />
        </div>
      )}
    </form>
  );
}
