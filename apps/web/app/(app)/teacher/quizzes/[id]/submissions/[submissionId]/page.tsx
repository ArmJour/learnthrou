import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { notFound } from "next/navigation";
import { formatDeadline } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { byName, requireTeacher } from "@/lib/teacher";

export const metadata: Metadata = { title: "Student answers | learnthrou" };

type SubmissionRow = {
  id: string;
  quiz_id: string;
  submitted_at: string;
  is_late: boolean;
  profiles: { display_name: string; is_demo: boolean; role: string } | null;
  quizzes: { title: string; sessions: { position: number; title: string } | null } | null;
};

type QuestionRow = {
  id: string;
  position: number;
  kind: "mc" | "essay";
  prompt: string;
  passage: string | null;
  image_alt: string | null;
  options: { id: string; position: number; text: string }[];
};

type Params = Promise<{ id: string; submissionId: string }>;

/** FR-25: one student's First attempt, read-only, question by question in the teacher's order. */
export default async function SubmissionPage({ params }: { params: Params }) {
  const { id: quizId, submissionId } = await params;
  const supabase = await createClient();

  const [{ data: submission }, { data: questions }, { data: answers }, { data: siblings }] = await Promise.all([
    supabase
      .from("submissions")
      .select("id, quiz_id, submitted_at, is_late, profiles(display_name, is_demo, role), quizzes(title, sessions(position, title))")
      .eq("id", submissionId)
      .eq("quiz_id", quizId)
      .maybeSingle<SubmissionRow>(),
    supabase
      .from("questions")
      .select("id, position, kind, prompt, passage, image_alt, options(id, position, text)")
      .eq("quiz_id", quizId)
      .order("position")
      .returns<QuestionRow[]>(),
    supabase.from("submission_answers").select("question_id, option_id, essay_text").eq("submission_id", submissionId),
    supabase.from("quiz_results").select("submission_id, display_name").eq("quiz_id", quizId),
    requireTeacher(),
  ]);
  // Results are Students only: the Demo account and the teacher's own tries are left out everywhere.
  const owner = submission?.profiles;
  if (!submission || !owner || owner.is_demo || owner.role !== "student") notFound();

  const questionIds = (questions ?? []).map((q) => q.id);
  const { data: keys } = questionIds.length
    ? await supabase.from("answer_keys").select("question_id, option_id").in("question_id", questionIds)
    : { data: [] };

  const correct = new Map((keys ?? []).map((k) => [k.question_id as string, k.option_id as string]));
  const answer = new Map((answers ?? []).map((a) => [a.question_id as string, a]));

  const mcQuestions = (questions ?? []).filter((q) => q.kind === "mc");
  const mcCorrect = mcQuestions.filter((q) => {
    const chosen = answer.get(q.id)?.option_id;
    return chosen && chosen === correct.get(q.id);
  }).length;

  // Previous and next student, in the same order as the results list.
  const order = [...(siblings ?? [])].sort(byName);
  const here = order.findIndex((s) => s.submission_id === submission.id);
  const prev = here > 0 ? order[here - 1] : null;
  const next = here >= 0 && here < order.length - 1 ? order[here + 1] : null;
  const hrefFor = (sid: string) => `/teacher/quizzes/${quizId}/submissions/${sid}`;

  const session = submission.quizzes?.sessions;

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
      <Link href={`/teacher/quizzes/${quizId}`} className="inline-flex min-h-11 items-center font-bold text-pen">
        <span aria-hidden className="mr-1">‹</span>All students
        <LinkPending />
      </Link>

      <p className="mt-4 font-bold text-ink-soft">
        {session && <>Session {session.position}: </>}
        {submission.quizzes?.title}
      </p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight break-words text-balance">
        {owner.display_name}
      </h1>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-lg">
        <dt className="text-ink-soft">Submitted</dt>
        <dd>
          {formatDeadline(submission.submitted_at)}{" "}
          {submission.is_late ? (
            <span className="hl hl-pink font-bold" data-on="true">
              late
            </span>
          ) : (
            "on time"
          )}
        </dd>
        {mcQuestions.length > 0 && (
          <>
            <dt className="text-ink-soft">Multiple choice</dt>
            <dd>
              <span className="font-extrabold">
                {mcCorrect} of {mcQuestions.length}
              </span>{" "}
              correct
            </dd>
          </>
        )}
      </dl>
      <p className="mt-2 text-ink-soft">Times are Jakarta time. This is the first attempt; retakes are not recorded.</p>

      <ol className="mt-10 flex flex-col">
        {(questions ?? []).map((q, i) => {
          const a = answer.get(q.id);
          return (
            <li key={q.id} className="flex gap-3 border-t-2 border-rule py-8 first:border-t-0 first:pt-0">
              <span aria-hidden className="w-7 shrink-0 text-xl font-extrabold text-ink-soft">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-extrabold leading-snug text-balance">
                  <span className="sr-only">Question {i + 1}: </span>
                  {q.prompt}
                </h2>
                {q.passage && (
                  <details className="mt-2">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-pen">
                      Show the passage
                    </summary>
                    <blockquote className="mt-3 max-w-[65ch] rounded-2xl border-2 border-ink bg-sky px-5 py-4 text-lg leading-relaxed whitespace-pre-line">
                      {q.passage}
                    </blockquote>
                  </details>
                )}
                {q.image_alt && <p className="mt-2 text-ink-soft">Picture: {q.image_alt}</p>}

                {q.kind === "mc" ? (
                  <McAnswer options={q.options} chosen={a?.option_id ?? null} correct={correct.get(q.id) ?? null} />
                ) : a?.essay_text ? (
                  <div className="ruled mt-4 rounded-2xl border-2 border-ink bg-white px-4 text-lg break-words whitespace-pre-wrap">
                    {a.essay_text}
                  </div>
                ) : (
                  <p className="mt-4 text-lg font-bold text-ink-soft">Left blank</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {(prev || next) && (
        <nav aria-label="Other students" className="mt-4 flex flex-wrap justify-between gap-3 border-t-2 border-rule pt-6">
          {prev ? (
            <Link
              href={hrefFor(prev.submission_id)}
              className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-bold"
            >
              <span aria-hidden className="mr-1">‹</span>
              <span className="sr-only">Previous student: </span>
              {prev.display_name}
              <LinkPending />
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={hrefFor(next.submission_id)}
              className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-bold"
            >
              <span className="sr-only">Next student: </span>
              {next.display_name}
              <span aria-hidden className="ml-1">›</span>
              <LinkPending />
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}

function McAnswer({
  options,
  chosen,
  correct,
}: {
  options: QuestionRow["options"];
  chosen: string | null;
  correct: string | null;
}) {
  const sorted = [...options].sort((a, b) => a.position - b.position);
  return (
    <>
      {!chosen && <p className="mt-4 text-lg font-bold text-ink-soft">Left blank</p>}
      <ul className="mt-4 flex flex-col gap-2">
        {sorted.map((o) => {
          const isChosen = o.id === chosen;
          const isCorrect = o.id === correct;
          // Words carry the meaning; the border and highlighter only repeat it.
          const label = isChosen && isCorrect ? "Their answer, correct" : isChosen ? "Their answer" : isCorrect ? "Correct answer" : null;
          return (
            <li
              key={o.id}
              className={`rounded-2xl border-2 px-4 py-3 text-lg ${isChosen || isCorrect ? "border-ink bg-white" : "border-line"}`}
            >
              <span className="leading-snug">
                <span className={isCorrect ? "hl" : "hl hl-pink"} data-on={isChosen}>
                  {o.text}
                </span>
              </span>
              {label && (
                <span className="mt-1 block text-base font-bold text-ink-soft">
                  {isCorrect && <span aria-hidden>✓ </span>}
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
