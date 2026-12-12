import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { NumSticker } from "@/components/stickers";
import { formatDeadline } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "@/lib/teacher";

export const metadata: Metadata = { title: "Results | learnthrou" };

type SessionRow = {
  id: string;
  position: number;
  title: string;
  quizzes: { id: string; title: string; deadline: string } | null;
};

export default async function TeacherPage() {
  const supabase = await createClient();

  const [{ data: sessions, error }, { data: results }, { count: studentCount }] = await Promise.all([
    supabase
      .from("sessions")
      .select("id, position, title, quizzes(id, title, deadline)")
      .order("position")
      .returns<SessionRow[]>(),
    supabase.from("quiz_results").select("quiz_id, is_late"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "student")
      .eq("is_demo", false),
    requireTeacher(),
  ]);

  const submitted = new Map<string, { total: number; late: number }>();
  for (const r of results ?? []) {
    const s = submitted.get(r.quiz_id) ?? { total: 0, late: 0 };
    s.total += 1;
    if (r.is_late) s.late += 1;
    submitted.set(r.quiz_id, s);
  }

  const withQuiz = (sessions ?? []).filter((s) => s.quizzes);

  return (
    <main className="mx-auto max-w-2xl px-4 pt-8 pb-16">
      <h1 className="text-4xl font-extrabold">Results</h1>
      <p className="mt-2 text-lg text-ink-soft">
        Each student&apos;s first attempt at every quiz. Retakes are not recorded.
      </p>

      {error && (
        <p role="alert" className="mt-8 text-lg">
          Results couldn&apos;t load. Refresh the page to try again.
        </p>
      )}

      {sessions && withQuiz.length === 0 && <p className="mt-8 text-lg">No session has a quiz yet.</p>}

      <ol className="mt-8 flex flex-col">
        {withQuiz.map((s) => {
          const quiz = s.quizzes!;
          const counts = submitted.get(quiz.id) ?? { total: 0, late: 0 };
          return (
            <li key={s.id} className="border-t-2 border-ink first:border-t-0">
              <Link href={`/teacher/quizzes/${quiz.id}`} className="group grid grid-cols-[3.5rem_1fr] items-start gap-4 py-6">
                <NumSticker n={s.position} className="size-14 text-[2rem]" />
                <div className="min-w-0">
                  <p className="font-bold text-ink-soft">Session {s.position}</p>
                  <h2 className="mt-1 text-2xl font-extrabold underline-offset-[0.2em] group-hover:underline group-hover:decoration-hl-pink group-hover:decoration-[3px]">{quiz.title}</h2>
                  <p className="mt-2 text-lg">
                    <span className="font-bold">
                      {counts.total} of {studentCount ?? 0}
                    </span>{" "}
                    {studentCount === 1 ? "student" : "students"} submitted
                    {counts.late > 0 && <>, {counts.late} late</>}
                  </p>
                  <p className="mt-1 text-ink-soft">Due {formatDeadline(quiz.deadline)}</p>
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
