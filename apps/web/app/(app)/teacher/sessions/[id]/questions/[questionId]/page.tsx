import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "@/lib/teacher";
import { QuestionForm } from "../../../../_components/question-form";

export const metadata: Metadata = { title: "Edit question | learnthrou" };

type QuestionRow = {
  id: string;
  quiz_id: string;
  kind: "mc" | "essay";
  prompt: string;
  passage: string | null;
  hint: string | null;
  image_path: string | null;
  image_alt: string | null;
  options: { id: string; position: number; text: string }[];
  quizzes: { session_id: string; title: string } | null;
};

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string; questionId: string }> }) {
  const { id, questionId } = await params;
  const supabase = await createClient();

  const [{ data: q }] = await Promise.all([
    supabase
      .from("questions")
      .select("id, quiz_id, kind, prompt, passage, hint, image_path, image_alt, options(id, position, text), quizzes(session_id, title)")
      .eq("id", questionId)
      .maybeSingle<QuestionRow>(),
    requireTeacher(),
  ]);
  // The question must belong to this session's quiz.
  if (!q || q.quizzes?.session_id !== id) notFound();

  const [{ data: key }, { count }, signed] = await Promise.all([
    supabase.from("answer_keys").select("option_id").eq("question_id", q.id).maybeSingle(),
    supabase.from("submissions").select("id", { count: "exact", head: true }).eq("quiz_id", q.quiz_id),
    q.image_path
      ? supabase.storage.from("question-images").createSignedUrl(q.image_path, 60 * 60)
      : Promise.resolve({ data: null }),
  ]);

  const options = [...q.options].sort((a, b) => a.position - b.position);
  const correctIndex = options.findIndex((o) => o.id === key?.option_id);

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
      <Link href={`/teacher/sessions/${id}#quiz`} className="inline-flex min-h-11 items-center font-bold text-pen">
        <span aria-hidden className="mr-1">‹</span>Back to the session
        <LinkPending />
      </Link>
      <p className="mt-4 font-bold text-ink-soft">{q.quizzes?.title}</p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight">
        {q.kind === "mc" ? "Edit multiple choice question" : "Edit essay question"}
      </h1>
      <div className="mt-8">
        <QuestionForm
          sessionId={id}
          quizId={q.quiz_id}
          questionId={q.id}
          kind={q.kind}
          answered={(count ?? 0) > 0}
          defaults={{
            prompt: q.prompt,
            passage: q.passage ?? "",
            hint: q.hint ?? "",
            image: signed.data?.signedUrl ? { url: signed.data.signedUrl, alt: q.image_alt ?? "" } : null,
            options: options.map(({ id: optionId, text }) => ({ id: optionId, text })),
            correctIndex: correctIndex >= 0 ? correctIndex : null,
          }}
        />
      </div>
    </main>
  );
}
