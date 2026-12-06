import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDeadline } from "@/lib/format";

type SessionRow = {
  id: string;
  position: number;
  title: string;
  summary: string | null;
  materials: { id: string; position: number; title: string; url: string }[];
  quizzes: { id: string; title: string; deadline: string; questions: { count: number }[] } | null;
};

async function loadSession(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sessions")
    .select("id, position, title, summary, materials(id, position, title, url), quizzes(id, title, deadline, questions(count))")
    .eq("id", id)
    .maybeSingle<SessionRow>();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const session = await loadSession((await params).id);
  return { title: session ? `${session.title} | learnthrou` : "Session not found | learnthrou" };
}

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await loadSession(id);
  if (!session) notFound();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const quiz = session.quizzes;
  const { data: profile } = auth?.claims
    ? await supabase.from("profiles").select("is_demo").eq("id", auth.claims.sub).single()
    : { data: null };
  // The shared Demo account always starts fresh, so its old submission is ignored.
  const { data: submission } =
    quiz && auth?.claims && !profile?.is_demo
      ? await supabase
          .from("submissions")
          .select("is_late")
          .eq("quiz_id", quiz.id)
          .eq("student_id", auth.claims.sub)
          .maybeSingle()
      : { data: null };

  const materials = [...session.materials].sort((a, b) => a.position - b.position);
  const questionCount = quiz?.questions[0]?.count ?? 0;

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
      <Link href="/sessions" className="inline-flex min-h-11 items-center font-bold text-pen">
        <span aria-hidden className="mr-1">‹</span>All sessions
      </Link>

      <p className="mt-4 font-bold text-ink-soft">Session {session.position}</p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight text-balance">{session.title}</h1>
      {session.summary && <p className="mt-3 max-w-[65ch] text-lg">{session.summary}</p>}

      {/* FR-09: materials come before the quiz. */}
      <section aria-labelledby="materials-heading" className="mt-10">
        <h2 id="materials-heading" className="text-2xl font-extrabold">
          Materials
        </h2>
        {materials.length === 0 ? (
          <p className="mt-3 text-lg text-ink-soft">Your teacher hasn&apos;t added slides for this session yet.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-8">
            {materials.map((m) => (
              <li key={m.id}>
                <h3 className="text-lg font-bold">{m.title}</h3>
                <div className="mt-2 aspect-video overflow-hidden rounded-xl border-2 border-ink bg-white">
                  <iframe
                    src={m.url}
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
        <section aria-labelledby="quiz-heading" className="mt-12 border-t-2 border-rule pt-8">
          <h2 id="quiz-heading" className="text-2xl font-extrabold">
            {quiz.title}
          </h2>
          <p className="mt-2 text-lg">
            {questionCount} {questionCount === 1 ? "question" : "questions"}. Due {formatDeadline(quiz.deadline)}.
          </p>
          {submission ? (
            <>
              <p className="mt-3 text-lg">
                <span className="hl font-bold" data-on="true">
                  You submitted this quiz
                </span>
                {submission.is_late ? ", after the deadline." : "."}
              </p>
              <p className="mt-1 text-ink-soft">You can take it again to practise. Your teacher only sees your first submission.</p>
              <Link
                href={`/sessions/${session.id}/quiz`}
                className="mt-5 inline-grid min-h-13 w-full place-items-center rounded-full border-2 border-ink px-6 text-lg font-extrabold sm:w-auto"
              >
                Practise again
              </Link>
            </>
          ) : (
            <Link
              href={`/sessions/${session.id}/quiz`}
              className="mt-5 inline-grid min-h-13 w-full place-items-center rounded-full bg-pen px-6 text-lg font-extrabold text-white sm:w-auto"
            >
              Start the quiz
            </Link>
          )}
        </section>
      )}
    </main>
  );
}
