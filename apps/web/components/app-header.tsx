"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
import { logOut } from "@/app/(auth)/actions";
import { LargeTextToggle } from "@/components/large-text";
import { LinkPending } from "@/components/pending";
import { Wordmark } from "@/components/wordmark";

type Props = { name: string | null; isTeacher: boolean };

/** The bar at the top of every logged-in page. It scrolls away: the quiz pins its own progress bar. */
export function AppHeader({ name, isTeacher }: Props) {
  const inTeacher = usePathname().startsWith("/teacher");
  return (
    // text-ink: the built-in 404 page turns body text white in dark mode.
    <header className="border-b-2 border-ink bg-white text-ink">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-5 py-2.5">
        <Link href="/sessions" aria-label="learnthrou, all sessions" className="flex min-h-11 items-center">
          <Wordmark className="text-[1.35rem] sm:text-3xl" />
          <LinkPending />
        </Link>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          {name && <span className="hidden max-w-48 truncate font-bold text-ink-soft sm:inline">{name}</span>}
          {isTeacher && (
            <Link
              href="/teacher"
              // "true", not "page": this marks the whole teacher area, and TeacherNav marks the page.
              aria-current={inTeacher ? "true" : undefined}
              className="flex min-h-11 items-center rounded-full border-2 border-ink bg-white px-3 font-bold hover:bg-butter aria-[current=true]:bg-hl"
            >
              Teacher
              <LinkPending />
            </Link>
          )}
          {/* The worksheet has its own pinned toggle; avoid showing two. */}
          <div className="[body:has([data-worksheet])_&]:hidden">
            <LargeTextToggle />
          </div>
          <form action={logOut}>
            {/* The teacher's extra link leaves no room for the words on a phone. */}
            <LogOutButton compact={isTeacher} />
          </form>
        </div>
      </div>
    </header>
  );
}

function LogOutButton({ compact }: { compact: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 font-bold text-pen underline-offset-4 hover:underline ${pending ? "busy" : ""}`}
    >
      {compact && (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-[1.4em] sm:hidden"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 4H5v16h5M10 12h10M16 8l4 4-4 4" />
        </svg>
      )}
      <span className={compact ? "max-sm:sr-only" : undefined}>{pending ? "Logging out…" : "Log out"}</span>
    </button>
  );
}
