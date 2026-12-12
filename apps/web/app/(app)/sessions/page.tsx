import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { createClient } from "@/lib/supabase/server";
import { formatDeadline } from "@/lib/format";
import { getClaims, getProfile } from "@/lib/viewer";
import { NumSticker, quizStatus, StatusSticker } from "@/components/stickers";

export const metadata: Metadata = { title: "Sessions | learnthrou" };

type SessionRow = {
  id: string;
  position: number;
  title: string;
  summary: string | null;
  quizzes: { id: string; title: string; deadline: string; questions: { count: number }[] } | null;
};

export default async function SessionsPage() {
  const supabase = await createClient();
  const userId = (await getClaims())?.sub ?? "";

  const [{ data: sessions, error }, { data: submissions }, profile] = await Promise.all([
    supabase
      .from("sessions")
      .select("id, position, title, summary, quizzes(id, title, deadline, questions(count))")
      .order("position")
      .returns<SessionRow[]>(),
    supabase.from("submissions").select("quiz_id, is_late").eq("student_id", userId),
    getProfile(),
  ]);

  // The shared Demo account always starts fresh, so its old submissions are ignored.
  const submitted = new Map(
    (profile?.is_demo ? [] : (submissions ?? [])).map((s) => [s.quiz_id as string, s.is_late as boolean]),
  );

  const list = sessions ?? [];
  const withQuiz = list.filter((s) => s.quizzes);
  const sentCount = withQuiz.filter((s) => submitted.has(s.quizzes!.id)).length;
  // Up next: the open quiz with the nearest deadline, or failing that the oldest one still not sent.
  const now = Date.now();
  const unsent = withQuiz
    .filter((s) => !submitted.has(s.quizzes!.id))
    .sort((a, b) => a.quizzes!.deadline.localeCompare(b.quizzes!.deadline));
  const next = unsent.find((s) => new Date(s.quizzes!.deadline).getTime() >= now) ?? unsent[0];
  const firstName = profile?.is_demo ? null : profile?.display_name?.split(" ")[0];

  return (
    <main className="pb-16">
      <div className="mx-auto max-w-5xl px-5 pt-4">
        <h1 className="text-[clamp(2.9rem,13vw,5.5rem)] leading-none font-extrabold">
          <span className="sweep">Sessions</span>
        </h1>
        <p className="mt-4 max-w-[38ch] text-xl text-ink-soft">
          {firstName && withQuiz.length > 0
            ? `${firstName}, you've sent ${sentCount} of ${withQuiz.length} ${withQuiz.length === 1 ? "quiz" : "quizzes"}. Read each session's slides, then take its quiz.`
            : "Read each session's slides, then take its quiz."}
        </p>
      </div>

      {error && (
        <p role="alert" className="mx-auto mt-8 max-w-5xl px-5 text-lg">
          Sessions couldn&apos;t load. Refresh the page to try again.
        </p>
      )}

      {next && <UpNext session={next} />}

      <div className="mx-auto max-w-5xl px-5">
        {sessions && sessions.length === 0 && (
          <p className="mt-10 text-lg">No sessions yet. Your teacher will add the first one soon.</p>
        )}

        <ol aria-label="All sessions" className="mt-10 border-b-2 border-ink empty:border-b-0">
          {list.map((s) => {
            const quiz = s.quizzes;
            return (
              <li key={s.id} className="border-t-2 border-ink">
                <Link
                  href={`/sessions/${s.id}`}
                  className="group grid grid-cols-[4.25rem_1fr] items-start gap-x-4 gap-y-3 py-5 sm:grid-cols-[5.5rem_1fr_auto] sm:items-center sm:gap-x-6"
                >
                  <NumSticker n={s.position} className="size-[4.25rem] text-[2.6rem] sm:size-[5.5rem] sm:text-[3.4rem]" />
                  <span className="min-w-0">
                    <h2 className="text-2xl leading-tight font-extrabold underline-offset-[0.2em] group-hover:underline group-hover:decoration-hl-pink group-hover:decoration-[3px]">
                      <span className="sr-only">Session {s.position}: </span>
                      {s.title}
                    </h2>
                    {s.summary && <span className="mt-1 block max-w-[60ch] text-lg text-ink-soft">{s.summary}</span>}
                  </span>
                  {quiz && (
                    <StatusSticker
                      status={quizStatus(quiz.deadline, submitted.get(quiz.id))}
                      className="col-start-2 justify-self-start sm:col-start-3 sm:row-start-1"
                    />
                  )}
                  <LinkPending />
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}

/** The next quiz to do, on a full-width ink band. */
function UpNext({ session }: { session: SessionRow }) {
  const quiz = session.quizzes!;
  const count = quiz.questions[0]?.count ?? 0;
  return (
    <section aria-labelledby="next-heading" className="relative mt-10 overflow-hidden bg-ink text-white">
      <Doodle />
      <div className="relative mx-auto grid max-w-5xl gap-4 px-5 py-8 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-8">
        <span
          aria-hidden
          className="grid size-26 -rotate-5 place-items-center rounded-[1.6rem] border-3 border-white bg-butter font-marker text-7xl font-extrabold text-ink shadow-[5px_5px_0_var(--color-hl-pink)]"
        >
          {session.position}
        </span>
        <div>
          <p className="text-[#dfe3f7]">Up next, due {formatDeadline(quiz.deadline)}</p>
          <h2 id="next-heading" className="mt-1 text-3xl leading-tight font-extrabold text-balance">
            <span className="sr-only">Session {session.position}: </span>
            {session.title}
          </h2>
          <p className="mt-1 text-[#dfe3f7]">
            {count} {count === 1 ? "question" : "questions"}. Read the slides first, then take the quiz.
          </p>
        </div>
        <Link
          href={`/sessions/${session.id}`}
          className="pop pop-light relative inline-grid min-h-13 place-items-center justify-self-start rounded-full border-2 border-ink bg-hl px-6 text-lg font-extrabold text-ink focus-visible:outline-white"
        >
          Open the session
          <LinkPending />
        </Link>
      </div>
    </section>
  );
}

/** A small hand-drawn star and squiggle in the corner of the ink band. */
function Doodle() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 140 110"
      className="pointer-events-none absolute -right-3 -bottom-3 w-32 opacity-90 sm:-top-3 sm:right-2 sm:bottom-auto sm:w-24 sm:rotate-12"
    >
      <path
        d="M70 14l9 20 22 3-16 15 4 22-19-11-19 11 4-22-16-15 22-3Z"
        fill="#ffe45e"
        stroke="#fff"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M10 96c18-10 30 8 48-2s30 6 48-4 22 4 30 0" fill="none" stroke="#7fe3b4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
