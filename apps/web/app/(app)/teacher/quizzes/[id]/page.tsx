import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { notFound } from "next/navigation";
import { formatDeadline, formatShort } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { byName, requireTeacher, type ResultRow } from "@/lib/teacher";

export const metadata: Metadata = { title: "Quiz results | learnthrou" };

type QuizRow = {
  id: string;
  title: string;
  deadline: string;
  sessions: { position: number; title: string } | null;
};

export default async function QuizResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: quiz }, { data: results, error }, { data: students }] = await Promise.all([
    supabase
      .from("quizzes")
      .select("id, title, deadline, sessions(position, title)")
      .eq("id", id)
      .maybeSingle<QuizRow>(),
    supabase
      .from("quiz_results")
      .select("quiz_id, submission_id, student_id, display_name, submitted_at, is_late, mc_correct, mc_total")
      .eq("quiz_id", id)
      .returns<ResultRow[]>(),
    supabase.from("profiles").select("id, display_name").eq("role", "student").eq("is_demo", false),
    requireTeacher(),
  ]);
  if (!quiz) notFound();

  const rows = [...(results ?? [])].sort(byName);
  const submittedIds = new Set(rows.map((r) => r.student_id));
  const missing = (students ?? []).filter((s) => !submittedIds.has(s.id)).sort(byName);
  const lateCount = rows.filter((r) => r.is_late).length;
  const hasMc = rows.some((r) => r.mc_total > 0);

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
      <Link href="/teacher" className="inline-flex min-h-11 items-center font-bold text-pen">
        <span aria-hidden className="mr-1">‹</span>All results
        <LinkPending />
      </Link>

      {quiz.sessions && (
        <p className="mt-4 font-bold text-ink-soft">
          Session {quiz.sessions.position}: {quiz.sessions.title}
        </p>
      )}
      <h1 className="mt-1 text-4xl font-extrabold leading-tight text-balance">{quiz.title}</h1>
      <p className="mt-2 text-lg text-ink-soft">Due {formatDeadline(quiz.deadline)} (Jakarta time)</p>

      {error ? (
        <p role="alert" className="mt-8 text-lg">
          Results couldn&apos;t load. Refresh the page to try again.
        </p>
      ) : (
        <p className="mt-6 text-lg">
          <span className="font-bold">
            {rows.length} of {rows.length + missing.length}
          </span>{" "}
          students submitted{lateCount > 0 && <>, {lateCount} late</>}.
        </p>
      )}

      <section aria-labelledby="submitted-heading" className="mt-8">
        <h2 id="submitted-heading" className="text-2xl font-extrabold">
          First attempts
        </h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-lg text-ink-soft">No one has submitted yet.</p>
        ) : (
          <ul className="mt-2 flex flex-col">
            {rows.map((r) => (
              <li key={r.submission_id} className="border-t-2 border-rule first:border-t-0">
                <Link
                  href={`/teacher/quizzes/${quiz.id}/submissions/${r.submission_id}`}
                  className="group flex items-start justify-between gap-4 py-4"
                >
                  <span className="min-w-0">
                    <span className="block text-lg font-bold break-words group-hover:text-pen">{r.display_name}</span>
                    <span className="mt-0.5 block text-ink-soft">
                      {formatShort(r.submitted_at)}
                      {", "}
                      {r.is_late ? (
                        <span className="hl hl-pink font-bold text-ink" data-on="true">
                          late
                        </span>
                      ) : (
                        "on time"
                      )}
                    </span>
                  </span>
                  {hasMc && (
                    <span className="shrink-0 text-right">
                      <span className="block text-lg font-extrabold">
                        {r.mc_correct}/{r.mc_total}
                      </span>
                      <span className="block text-sm text-ink-soft">multiple choice</span>
                    </span>
                  )}
                  <LinkPending />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {missing.length > 0 && (
        <section aria-labelledby="missing-heading" className="mt-10 border-t-2 border-rule pt-8">
          <h2 id="missing-heading" className="text-2xl font-extrabold">
            Not submitted yet
          </h2>
          <ul className="mt-3 flex flex-col gap-1 text-lg">
            {missing.map((s) => (
              <li key={s.id}>{s.display_name}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
