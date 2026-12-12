import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { NumSticker } from "@/components/stickers";
import { smallPrimaryButton } from "@/components/form";
import { formatDeadline } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "@/lib/teacher";

export const metadata: Metadata = { title: "Sessions | learnthrou" };

type SessionRow = {
  id: string;
  position: number;
  title: string;
  materials: { count: number }[];
  quizzes: { title: string; deadline: string; questions: { count: number }[] } | null;
};

export default async function TeacherSessionsPage() {
  const supabase = await createClient();
  const [{ data: sessions, error }] = await Promise.all([
    supabase
      .from("sessions")
      .select("id, position, title, materials(count), quizzes(title, deadline, questions(count))")
      .order("position")
      .returns<SessionRow[]>(),
    requireTeacher(),
  ]);

  return (
    <main className="mx-auto max-w-2xl px-4 pt-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold">Sessions</h1>
        <Link href="/teacher/sessions/new" className={smallPrimaryButton}>
          Add a session
          <LinkPending />
        </Link>
      </div>
      <p className="mt-2 text-lg text-ink-soft">Each session has its slides and at most one quiz.</p>

      {error && (
        <p role="alert" className="mt-8 text-lg">
          Sessions couldn&apos;t load. Refresh the page to try again.
        </p>
      )}
      {sessions && sessions.length === 0 && <p className="mt-8 text-lg">No sessions yet. Add the first one.</p>}

      <ol className="mt-6 flex flex-col">
        {(sessions ?? []).map((s) => {
          const slides = s.materials[0]?.count ?? 0;
          const questions = s.quizzes?.questions[0]?.count ?? 0;
          return (
            <li key={s.id} className="border-t-2 border-ink first:border-t-0">
              <Link href={`/teacher/sessions/${s.id}`} className="group grid grid-cols-[3.5rem_1fr] items-start gap-4 py-5">
                <NumSticker n={s.position} className="size-14 text-[2rem]" />
                <div className="min-w-0">
                  <p className="font-bold text-ink-soft">Session {s.position}</p>
                  <h2 className="mt-1 text-2xl font-extrabold underline-offset-[0.2em] group-hover:underline group-hover:decoration-hl-pink group-hover:decoration-[3px]">{s.title}</h2>
                  <p className="mt-2 text-ink-soft">
                    {slides === 0 ? "No slides" : slides === 1 ? "1 set of slides" : `${slides} sets of slides`}
                    {" · "}
                    {s.quizzes
                      ? `Quiz: ${questions} ${questions === 1 ? "question" : "questions"}, due ${formatDeadline(s.quizzes.deadline)}`
                      : "No quiz"}
                  </p>
                </div>
                <LinkPending />
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
