import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "@/lib/teacher";
import { QuestionForm } from "../../../../_components/question-form";

export const metadata: Metadata = { title: "New question | learnthrou" };

export default async function NewQuestionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ kind?: string }>;
}) {
  const [{ id }, { kind: rawKind }] = await Promise.all([params, searchParams]);
  const kind = rawKind === "essay" ? "essay" : "mc";
  const supabase = await createClient();

  const [{ data: quiz }] = await Promise.all([
    supabase
      .from("quizzes")
      .select("id, title, sessions(position, title)")
      .eq("session_id", id)
      .maybeSingle<{ id: string; title: string; sessions: { position: number; title: string } | null }>(),
    requireTeacher(),
  ]);
  if (!quiz) notFound();

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
      <Link href={`/teacher/sessions/${id}#quiz`} className="inline-flex min-h-11 items-center font-bold text-pen">
        <span aria-hidden className="mr-1">‹</span>Back to the session
        <LinkPending />
      </Link>
      <p className="mt-4 font-bold text-ink-soft">
        {quiz.sessions && <>Session {quiz.sessions.position}: </>}
        {quiz.title}
      </p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight">
        {kind === "mc" ? "New multiple choice question" : "New essay question"}
      </h1>
      {kind === "essay" && (
        <p className="mt-2 max-w-[65ch] text-lg text-ink-soft">
          Students type their answer. You read it in Results; the site doesn&apos;t mark it.
        </p>
      )}
      <div className="mt-8">
        <QuestionForm
          sessionId={id}
          quizId={quiz.id}
          questionId={null}
          kind={kind}
          answered={false}
          defaults={{ prompt: "", passage: "", hint: "", image: null, options: [], correctIndex: null }}
        />
      </div>
    </main>
  );
}
