import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDeadline } from "@/lib/format";
import { toEmbedLink } from "@/lib/embed";
import { getClaims, getProfile } from "@/lib/viewer";
import { NumSticker } from "@/components/stickers";

type SessionRow = {
  id: string;
  position: number;
  title: string;
  summary: string | null;
  materials: { id: string; position: number; title: string; url: string }[];
  quizzes: { id: string; title: string; deadline: string; questions: { count: number }[] } | null;
};

/** Links saved before Canva links were rewritten on save still get their embed form. */
function frameSrc(saved: string) {
  const link = toEmbedLink(saved);
  return "url" in link ? link.url : saved;
}

/** Cached for one render: the title and the page share one query. */
const loadSession = cache(async (id: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sessions")
    .select("id, position, title, summary, materials(id, position, title, url), quizzes(id, title, deadline, questions(count))")
    .eq("id", id)
    .maybeSingle<SessionRow>();
  return data;
});

/** The student's First attempt, found by Session so it need not wait for the Quiz to load. */
async function loadSubmission(sessionId: string) {
  const claims = await getClaims();
  if (!claims) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("submissions")
    .select("is_late, quizzes!inner(session_id)")
    .eq("quizzes.session_id", sessionId)
    .eq("student_id", claims.sub)
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const session = await loadSession((await params).id);
  return { title: session ? `${session.title} | learnthrou` : "Session not found | learnthrou" };
}

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [session, profile, stored] = await Promise.all([loadSession(id), getProfile(), loadSubmission(id)]);
  if (!session) notFound();

  const quiz = session.quizzes;
  // The shared Demo account always starts fresh, so its old submission is ignored.
  const submission = profile?.is_demo ? null : stored;

  const materials = [...session.materials].sort((a, b) => a.position - b.position);
  const questionCount = quiz?.questions[0]?.count ?? 0;

  return (
    <main className="notebook min-h-[calc(100dvh-4.25rem)] pb-20">
      {/* Wide enough to read the slides on a monitor or projector. */}
      <div className="mx-auto max-w-5xl px-5 pt-2">
        <Link href="/sessions" className="inline-flex min-h-11 items-center font-bold text-pen underline-offset-4 hover:underline">
          <span aria-hidden className="mr-1">‹</span>All sessions
          <LinkPending />
        </Link>

        <div className="mt-4 flex items-start gap-5">
          <NumSticker n={session.position} className="mt-1 size-16 text-[2.4rem] sm:size-20 sm:text-5xl" />
          <div className="min-w-0">
            <p className="font-bold text-ink-soft">Session {session.position}</p>
            <h1 className="text-[clamp(2.25rem,8vw,3.75rem)] leading-[1.05] font-extrabold text-balance">
              <span className="sweep">{session.title}</span>
            </h1>
          </div>
        </div>
        {session.summary && <p className="mt-5 max-w-[60ch] text-xl text-ink-soft">{session.summary}</p>}

        {/* FR-09: materials come before the quiz. */}
        <section aria-labelledby="materials-heading" className="mt-12 border-t-2 border-ink pt-8">
          <h2 id="materials-heading" className="text-3xl font-extrabold">
            Materials
          </h2>
          {materials.length === 0 ? (
            <p className="mt-4 rounded-2xl border-2 border-dashed border-line bg-white px-5 py-4 text-lg text-ink-soft">
              Your teacher hasn&apos;t added slides for this session yet.
            </p>
          ) : (
            <ul className="mt-5 flex flex-col gap-10">
              {materials.map((m) => (
                <li key={m.id}>
                  <h3 className="text-xl font-bold">{m.title}</h3>
                  <div className="mt-3 aspect-video overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-pop">
                    <iframe
                      src={frameSrc(m.url)}
                      title={m.title}
                      loading="lazy"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {quiz && (
          <section
            aria-labelledby="quiz-heading"
            className="mt-14 rounded-3xl border-2 border-ink bg-ink p-6 text-white shadow-[6px_6px_0_var(--color-hl-pink)] sm:p-8"
          >
            <p className="text-[#dfe3f7]">
              {questionCount} {questionCount === 1 ? "question" : "questions"}, due {formatDeadline(quiz.deadline)}
            </p>
            <h2 id="quiz-heading" className="mt-1 text-3xl leading-tight font-extrabold text-balance">
              {quiz.title}
            </h2>
            {submission ? (
              <>
                <p className="mt-4 text-lg">
                  <span
                    className={`tag mr-2 align-middle text-base text-ink ${submission.is_late ? "bg-hl-pink" : "bg-hl-mint"}`}
                    aria-hidden
                  >
                    {submission.is_late ? "Late, but in" : "Done!"}
                  </span>
                  You submitted this quiz{submission.is_late ? ", after the deadline." : "."}
                </p>
                <p className="mt-2 text-[#dfe3f7]">
                  You can take it again to practise. Your teacher only sees your first submission.
                </p>
                <Link
                  href={`/sessions/${session.id}/quiz`}
                  className="pop pop-light mt-6 inline-grid min-h-13 w-full place-items-center rounded-full border-2 border-ink bg-white px-6 text-lg font-extrabold text-ink focus-visible:outline-white sm:w-auto"
                >
                  Practise again
                  <LinkPending />
                </Link>
              </>
            ) : (
              <Link
                href={`/sessions/${session.id}/quiz`}
                className="pop pop-light mt-6 inline-grid min-h-13 w-full place-items-center rounded-full border-2 border-ink bg-hl px-6 text-lg font-extrabold text-ink focus-visible:outline-white sm:w-auto"
              >
                Start the quiz
                <LinkPending />
              </Link>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
