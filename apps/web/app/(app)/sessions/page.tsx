import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDeadline } from "@/lib/format";

export const metadata: Metadata = { title: "Sessions | learnthrou" };

type SessionRow = {
  id: string;
  position: number;
  title: string;
  summary: string | null;
  quizzes: { id: string; title: string; deadline: string } | null;
};

export default async function SessionsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub ?? "";

  const [{ data: sessions, error }, { data: submissions }, { data: profile }] = await Promise.all([
    supabase
      .from("sessions")
      .select("id, position, title, summary, quizzes(id, title, deadline)")
      .order("position")
      .returns<SessionRow[]>(),
    supabase.from("submissions").select("quiz_id, is_late").eq("student_id", userId),
    supabase.from("profiles").select("is_demo").eq("id", userId).single(),
  ]);

  // The shared Demo account always starts fresh, so its old submissions are ignored.
  const submitted = new Map(
    (profile?.is_demo ? [] : (submissions ?? [])).map((s) => [s.quiz_id as string, s.is_late as boolean]),
  );

  return (
    <main className="mx-auto max-w-2xl px-4 pt-8 pb-16">
      <h1 className="text-4xl font-extrabold">Sessions</h1>
      <p className="mt-2 text-lg text-ink-soft">Read each session&apos;s materials, then take its quiz.</p>

      {error && (
        <p role="alert" className="mt-8 text-lg">
          Sessions couldn&apos;t load. Refresh the page to try again.
        </p>
      )}

      {sessions && sessions.length === 0 && (
        <p className="mt-8 text-lg">No sessions yet. Your teacher will add the first one soon.</p>
      )}

      <ol className="mt-8 flex flex-col">
        {(sessions ?? []).map((s) => {
          const quiz = s.quizzes;
          const status = quiz ? submitted.get(quiz.id) : undefined;
          return (
            <li key={s.id} className="border-t-2 border-rule first:border-t-0">
              <Link href={`/sessions/${s.id}`} className="group block py-6">
                <p className="font-bold text-ink-soft">Session {s.position}</p>
                <h2 className="mt-1 text-2xl font-extrabold group-hover:text-pen">{s.title}</h2>
                {s.summary && <p className="mt-2 max-w-[65ch] text-lg">{s.summary}</p>}
                {quiz && (
                  <p className="mt-3 text-ink-soft">
                    {status === undefined ? (
                      <>Quiz due {formatDeadline(quiz.deadline)}</>
                    ) : (
                      <>
                        <span className="hl font-bold text-ink" data-on="true">
                          Quiz submitted
                        </span>
                        {status ? ", after the deadline" : ""}
                      </>
                    )}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
