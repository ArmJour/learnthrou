import Link from "next/link";
import { LinkPending } from "@/components/pending";

/** Says only that the page is missing, so a Student cannot tell that a teacher page exists. */
export function NotFoundMessage() {
  return (
    <>
      {/* Not a metadata export: the hidden page's own title, such as "Results", would replace it. */}
      <title>Page not found | learnthrou</title>
      <main className="notebook grid min-h-[calc(100dvh-4.25rem)] place-items-center px-5 py-12">
        <div className="flex max-w-md flex-col items-center text-center">
          <p
            aria-hidden
            className="-rotate-3 rounded-[1.75rem] border-3 border-ink bg-butter px-7 py-5 font-marker text-7xl leading-none font-extrabold shadow-[6px_6px_0_var(--color-hl-pink)]"
          >
            404
          </p>
          <h1 className="mt-10 text-4xl leading-tight font-extrabold text-balance">This page isn&apos;t here</h1>
          <p className="mt-3 text-lg text-ink-soft">The link may be old or mistyped. Your sessions are still where you left them.</p>
          <Link
            href="/sessions"
            className="pop mt-8 inline-grid min-h-13 place-items-center rounded-full border-2 border-ink bg-pen px-7 text-lg font-extrabold text-white"
          >
            Go to your sessions
            <LinkPending />
          </Link>
        </div>
      </main>
    </>
  );
}
