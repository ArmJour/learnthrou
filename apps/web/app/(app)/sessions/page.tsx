import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { createClient } from "@/lib/supabase/server";
import { formatDeadline } from "@/lib/format";
import { getClaims, getProfile } from "@/lib/viewer";
import { quizStatus, StatusSticker } from "@/components/stickers";
import { stickerStyle } from "@/lib/stickers";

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
    <main className="notebook min-h-[calc(100dvh-4.25rem)] pb-20">
      <div className="mx-auto max-w-7xl px-5 pt-5 lg:pt-8">
        <h1 className="text-[clamp(2.9rem,13vw,5rem)] leading-none font-extrabold">
          <span className="sweep">Sessions</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-xl text-ink-soft">
          {firstName && `Hi ${firstName}! `}Read each session&apos;s slides, then take its quiz.
        </p>

        {error && (
          <p role="alert" className="mt-8 text-lg">
            Sessions couldn&apos;t load. Refresh the page to try again.
          </p>
        )}

        {withQuiz.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_22rem]">
            {next ? <UpNext session={next} overdue={new Date(next.quizzes!.deadline).getTime() < now} /> : <AllSent />}
            <Progress sessions={withQuiz} isSent={(quizId) => submitted.has(quizId)} sentCount={sentCount} />
          </div>
        )}

        {sessions && sessions.length === 0 && (
          <p className="mt-10 text-lg">No sessions yet. Your teacher will add the first one soon.</p>
        )}

        {list.length > 0 && (
          <section aria-labelledby="all-heading" className="mt-14">
            <h2 id="all-heading" className="text-3xl font-extrabold">
              All sessions
            </h2>
            <ol className="mt-6 grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((s) => (
                <li key={s.id}>
                  <SessionCard session={s} submittedLate={s.quizzes ? submitted.get(s.quizzes.id) : undefined} />
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}

const questionsLabel = (count: number) => `${count} ${count === 1 ? "question" : "questions"}`;

/** One session as a sticker card: its colour and number on top, what it is about below. */
function SessionCard({ session, submittedLate }: { session: SessionRow; submittedLate: boolean | undefined }) {
  const quiz = session.quizzes;
  return (
    <Link
      href={`/sessions/${session.id}`}
      style={stickerStyle(session.position)}
      className="pop group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-ink bg-white"
    >
      <span className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-(--c) px-5 py-4">
        <span
          aria-hidden
          className="num-sticker size-16 text-[2.4rem]"
          style={{ "--c": "white" } as React.CSSProperties}
        >
          {session.position}
        </span>
        {quiz && <StatusSticker status={quizStatus(quiz.deadline, submittedLate)} />}
      </span>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <h3 className="font-marker text-2xl leading-tight font-extrabold underline-offset-[0.2em] group-hover:underline group-hover:decoration-hl-pink group-hover:decoration-[3px]">
          <span className="sr-only">Session {session.position}: </span>
          {session.title}
        </h3>
        {session.summary && <span className="mt-2 block text-lg text-ink-soft">{session.summary}</span>}
        <span className="mt-auto flex items-center justify-between gap-3 pt-4 font-bold">
          {quiz ? `Quiz: ${questionsLabel(quiz.questions[0]?.count ?? 0)}` : "No quiz"}
          <span aria-hidden className="text-2xl leading-none text-pen transition-[translate] group-hover:translate-x-1 motion-reduce:transition-none">
            →
          </span>
        </span>
      </div>
      <LinkPending />
    </Link>
  );
}

/** The next quiz to do, on a big ink card. */
function UpNext({ session, overdue }: { session: SessionRow; overdue: boolean }) {
  const quiz = session.quizzes!;
  return (
    <section
      aria-labelledby="next-heading"
      className="relative overflow-hidden rounded-3xl border-2 border-ink bg-ink p-6 text-white shadow-[6px_6px_0_var(--color-hl-pink)] sm:p-8"
    >
      <Doodle />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:gap-8">
        <span
          aria-hidden
          className="grid size-26 shrink-0 -rotate-5 place-items-center rounded-[1.6rem] border-3 border-white bg-butter font-marker text-7xl font-extrabold text-ink shadow-[5px_5px_0_var(--color-hl-pink)]"
        >
          {session.position}
        </span>
        <div className="min-w-0">
          <p className="text-lg text-[#dfe3f7]">
            {overdue ? "Still to send, was due" : "Up next, due"} {formatDeadline(quiz.deadline)}
          </p>
          <h2 id="next-heading" className="mt-1 text-4xl leading-tight font-extrabold text-balance">
            <span className="sr-only">Session {session.position}: </span>
            {session.title}
          </h2>
          <p className="mt-2 max-w-[46ch] text-lg text-[#dfe3f7]">
            {questionsLabel(quiz.questions[0]?.count ?? 0)}. Read the slides first, then take the quiz.
          </p>
          <Link
            href={`/sessions/${session.id}`}
            className="pop pop-light mt-6 inline-grid min-h-13 place-items-center rounded-full border-2 border-ink bg-hl px-6 text-lg font-extrabold text-ink focus-visible:outline-white"
          >
            Open the session
            <LinkPending />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Takes the place of UpNext once every quiz is in. */
function AllSent() {
  return (
    <section className="grid content-center rounded-3xl border-2 border-ink bg-mint p-6 shadow-pop-lg sm:p-8">
      <h2 className="text-4xl leading-tight font-extrabold">You&apos;re all caught up!</h2>
      <p className="mt-2 max-w-[46ch] text-lg">
        Every quiz is sent. Open any session to read it again or practise its quiz.
      </p>
    </section>
  );
}

/** A sticker sheet: one number per quiz, coloured in once the quiz is sent. */
function Progress({
  sessions,
  isSent,
  sentCount,
}: {
  sessions: SessionRow[];
  isSent: (quizId: string) => boolean;
  sentCount: number;
}) {
  return (
    <section aria-labelledby="progress-heading" className="rounded-3xl border-2 border-ink bg-white p-6 shadow-pop-lg">
      <h2 id="progress-heading" className="text-2xl font-extrabold">
        Your quizzes
      </h2>
      <p className="mt-1 text-lg text-ink-soft">
        <span className="font-bold text-ink">
          {sentCount} of {sessions.length}
        </span>{" "}
        sent
      </p>
      {/* The sentence above says the same thing in words. */}
      <div aria-hidden className="mt-5 flex flex-wrap gap-3">
        {sessions.map((s) =>
          isSent(s.quizzes!.id) ? (
            <span key={s.id} className="num-sticker size-12 text-2xl" style={stickerStyle(s.position)}>
              ✓
            </span>
          ) : (
            <span
              key={s.id}
              className="grid size-12 place-items-center rounded-[0.6rem] border-2 border-dashed border-line font-marker text-xl font-extrabold text-ink-soft"
            >
              {s.position}
            </span>
          ),
        )}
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
      className="pointer-events-none absolute top-5 right-3 w-28 opacity-90 sm:top-auto sm:right-4 sm:bottom-3 sm:w-40"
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
