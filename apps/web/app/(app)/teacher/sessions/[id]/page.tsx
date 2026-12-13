import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { notFound } from "next/navigation";
import { smallButton } from "@/components/form";
import { toJakartaInput } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "@/lib/teacher";
import { deleteMaterial, deleteQuestion, deleteQuiz, deleteSession, moveItem } from "../../actions";
import { ActionButton } from "../../_components/action-button";
import { MaterialForm, QuizForm, SessionForm } from "../../_components/forms";

export const metadata: Metadata = { title: "Edit session | learnthrou" };

type SessionRow = {
  id: string;
  position: number;
  title: string;
  summary: string | null;
  materials: { id: string; position: number; title: string; url: string }[];
  quizzes: {
    id: string;
    title: string;
    deadline: string;
    questions: {
      id: string;
      position: number;
      kind: "mc" | "essay";
      prompt: string;
      image_path: string | null;
      options: { id: string; text: string }[];
    }[];
  } | null;
};

const arrowButton =
  "grid size-11 place-items-center rounded-full border-2 border-ink bg-white font-extrabold shadow-pop-sm aria-disabled:opacity-40 aria-disabled:shadow-none disabled:opacity-40";

export default async function EditSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: session }] = await Promise.all([
    supabase
      .from("sessions")
      .select(
        "id, position, title, summary, materials(id, position, title, url), quizzes(id, title, deadline, questions(id, position, kind, prompt, image_path, options(id, text)))",
      )
      .eq("id", id)
      .maybeSingle<SessionRow>(),
    requireTeacher(),
  ]);
  if (!session) notFound();

  const quiz = session.quizzes;
  const materials = [...session.materials].sort((a, b) => a.position - b.position);
  const questions = [...(quiz?.questions ?? [])].sort((a, b) => a.position - b.position);

  const [{ data: keys }, { count: submissionCount }] = await Promise.all([
    questions.length
      ? supabase.from("answer_keys").select("question_id, option_id").in("question_id", questions.map((q) => q.id))
      : Promise.resolve({ data: [] as { question_id: string; option_id: string }[] }),
    quiz
      ? supabase.from("submissions").select("id", { count: "exact", head: true }).eq("quiz_id", quiz.id)
      : Promise.resolve({ count: 0 }),
  ]);
  const correct = new Map((keys ?? []).map((k) => [k.question_id as string, k.option_id as string]));
  const answered = (submissionCount ?? 0) > 0;

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/teacher/sessions" className="inline-flex min-h-11 items-center font-bold text-pen">
          <span aria-hidden className="mr-1">‹</span>All sessions
          <LinkPending />
        </Link>
        <Link href={`/sessions/${session.id}`} className="inline-flex min-h-11 items-center font-bold text-pen">
          See it as a student<span aria-hidden className="ml-1">›</span>
          <LinkPending />
        </Link>
      </div>

      <p className="mt-4 font-bold text-ink-soft">Session {session.position}</p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight text-balance">{session.title}</h1>

      <section aria-labelledby="details-heading" className="mt-10">
        <h2 id="details-heading" className="text-2xl font-extrabold">
          Details
        </h2>
        <div className="mt-4">
          <SessionForm
            sessionId={session.id}
            defaults={{ position: session.position, title: session.title, summary: session.summary ?? "" }}
          />
        </div>
      </section>

      <section aria-labelledby="slides-heading" className="mt-12 border-t-2 border-rule pt-8">
        <h2 id="slides-heading" className="text-2xl font-extrabold">
          Slides
        </h2>
        <p className="mt-1 text-ink-soft">Students see these before the quiz, in this order.</p>
        {materials.length === 0 ? (
          <p className="mt-4 text-lg">No slides yet.</p>
        ) : (
          <ol className="mt-4 flex flex-col gap-3">
            {materials.map((m, i) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink bg-white p-3">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-lg font-bold break-words">{m.title}</p>
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center font-bold text-pen"
                  >
                    Open the slides<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ActionButton
                    action={moveItem.bind(null, "material", m.id, true)}
                    className={arrowButton}
                    aria-label={`Move ${m.title} up`}
                  >
                    <span aria-hidden>↑</span>
                  </ActionButton>
                  <ActionButton
                    action={moveItem.bind(null, "material", m.id, false)}
                    className={arrowButton}
                    aria-label={`Move ${m.title} down`}
                  >
                    <span aria-hidden>↓</span>
                  </ActionButton>
                  <ActionButton
                    action={deleteMaterial.bind(null, m.id)}
                    confirm={`Remove “${m.title}” from this session?`}
                    className="min-h-11 rounded-full px-3 font-bold text-pen"
                    aria-label={`Remove ${m.title}`}
                  >
                    Remove
                  </ActionButton>
                </div>
                <span className="sr-only">
                  {i + 1} of {materials.length}
                </span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-6 rounded-2xl border-2 border-dashed border-ink p-4">
          <h3 className="text-xl font-extrabold">Add slides</h3>
          <div className="mt-4">
            <MaterialForm sessionId={session.id} />
          </div>
        </div>
      </section>

      <section id="quiz" aria-labelledby="quiz-heading" className="mt-12 scroll-mt-4 border-t-2 border-rule pt-8">
        <h2 id="quiz-heading" className="text-2xl font-extrabold">
          Quiz
        </h2>
        {!quiz ? (
          <>
            <p className="mt-1 text-ink-soft">This session has no quiz yet. Create one, then add its questions.</p>
            <div className="mt-4">
              <QuizForm sessionId={session.id} quizId={null} defaults={{ title: `${session.title} quiz`, deadline: "" }} />
            </div>
          </>
        ) : (
          <>
            {answered && (
              <p className="mt-2 rounded-2xl border-2 border-ink bg-butter px-4 py-3 text-lg">
                {submissionCount} {submissionCount === 1 ? "student has" : "students have"} already submitted. You can
                still fix wording and the correct answer (scores update), but questions can&apos;t be removed.
              </p>
            )}
            <div className="mt-4">
              <QuizForm
                sessionId={session.id}
                quizId={quiz.id}
                defaults={{ title: quiz.title, deadline: toJakartaInput(quiz.deadline) }}
              />
            </div>

            <h3 className="mt-10 text-xl font-extrabold">Questions</h3>
            <p className="mt-1 text-ink-soft">Each student gets these in their own shuffled order.</p>
            {questions.length === 0 ? (
              <p className="mt-4 text-lg">No questions yet.</p>
            ) : (
              <ol className="mt-4 flex flex-col gap-3">
                {questions.map((q, i) => {
                  const key = correct.get(q.id);
                  const keyText = q.options.find((o) => o.id === key)?.text;
                  return (
                    <li key={q.id} className="rounded-2xl border-2 border-ink bg-white p-4">
                      <p className="font-bold text-ink-soft">
                        {i + 1}. {q.kind === "mc" ? `Multiple choice, ${q.options.length} options` : "Essay"}
                        {q.image_path && ", with picture"}
                      </p>
                      <p className="mt-1 text-lg font-bold break-words">{q.prompt}</p>
                      {q.kind === "mc" && (
                        <p className="mt-1 break-words text-ink-soft">
                          Correct: {keyText ? <span className="font-bold text-ink">{keyText}</span> : "not set"}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Link href={`/teacher/sessions/${session.id}/questions/${q.id}`} className={smallButton}>
                          Edit<span className="sr-only"> question {i + 1}</span>
                          <LinkPending />
                        </Link>
                        <ActionButton
                          action={moveItem.bind(null, "question", q.id, true)}
                          className={arrowButton}
                          aria-label={`Move question ${i + 1} up`}
                        >
                          <span aria-hidden>↑</span>
                        </ActionButton>
                        <ActionButton
                          action={moveItem.bind(null, "question", q.id, false)}
                          className={arrowButton}
                          aria-label={`Move question ${i + 1} down`}
                        >
                          <span aria-hidden>↓</span>
                        </ActionButton>
                        {!answered && (
                          <ActionButton
                            action={deleteQuestion.bind(null, q.id)}
                            confirm={`Delete question ${i + 1}? This can't be undone.`}
                            className="min-h-11 rounded-full px-3 font-bold text-pen"
                          >
                            Delete<span className="sr-only"> question {i + 1}</span>
                          </ActionButton>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/teacher/sessions/${session.id}/questions/new?kind=mc`} className={smallButton}>
                Add a multiple choice question
                <LinkPending />
              </Link>
              <Link href={`/teacher/sessions/${session.id}/questions/new?kind=essay`} className={smallButton}>
                Add an essay question
                <LinkPending />
              </Link>
            </div>

            {!answered && (
              <div className="mt-10 flex flex-wrap gap-3">
                <ActionButton
                  action={deleteQuiz.bind(null, quiz.id)}
                  confirm="Delete this quiz and all its questions? This can't be undone."
                  className="min-h-11 rounded-full px-3 font-bold text-pen"
                >
                  Delete this quiz
                </ActionButton>
              </div>
            )}
          </>
        )}
      </section>

      {!answered && (
        <section aria-labelledby="delete-heading" className="mt-12 border-t-2 border-rule pt-8">
          <h2 id="delete-heading" className="text-2xl font-extrabold">
            Delete this session
          </h2>
          <p className="mt-1 text-ink-soft">Removes its slides, quiz and questions. This can&apos;t be undone.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ActionButton
              action={deleteSession.bind(null, session.id)}
              confirm={`Delete Session ${session.position}, “${session.title}”, with its slides and quiz? This can't be undone.`}
              className={smallButton}
            >
              Delete session
            </ActionButton>
          </div>
        </section>
      )}
    </main>
  );
}
