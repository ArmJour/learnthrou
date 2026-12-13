import { createClient } from "@/lib/supabase/server";
import { seededRandom, shuffle } from "@/lib/shuffle";

export type QuizOption = { id: string; text: string };

export type QuizQuestion =
  | {
      id: string;
      kind: "mc";
      prompt: string;
      passage: string | null;
      image: { url: string; alt: string } | null;
      options: QuizOption[];
    }
  | { id: string; kind: "essay"; prompt: string; passage: string | null; hint: string | null };

export type QuizForStudent = {
  id: string;
  title: string;
  deadline: string;
  isPastDeadline: boolean;
  questions: QuizQuestion[];
  /** The student's First attempt, if they already submitted. */
  firstSubmission: { submittedAt: string; isLate: boolean } | null;
};

type Row = {
  id: string;
  title: string;
  deadline: string;
  questions: {
    id: string;
    position: number;
    kind: "mc" | "essay";
    prompt: string;
    passage: string | null;
    hint: string | null;
    image_path: string | null;
    image_alt: string | null;
    options: { id: string; position: number; text: string }[];
  }[];
};

/**
 * Loads a Session's Quiz for the logged-in Student, in that Student's own
 * shuffled order. Correct answers are never selected (students cannot read
 * them anyway).
 */
export async function loadQuizForStudent(sessionId: string, studentId: string): Promise<QuizForStudent | null> {
  const supabase = await createClient();

  // The submission is found by Session, so both queries can run at once.
  const [{ data: quiz }, { data: submission }] = await Promise.all([
    supabase
      .from("quizzes")
      .select(
        "id, title, deadline, questions(id, position, kind, prompt, passage, hint, image_path, image_alt, options(id, position, text))",
      )
      .eq("session_id", sessionId)
      .maybeSingle<Row>(),
    supabase
      .from("submissions")
      .select("submitted_at, is_late, quizzes!inner(session_id)")
      .eq("quizzes.session_id", sessionId)
      .eq("student_id", studentId)
      .maybeSingle(),
  ]);
  if (!quiz) return null;

  const paths = quiz.questions.map((q) => q.image_path).filter((p): p is string => Boolean(p));
  const signed = new Map<string, string>();
  if (paths.length) {
    const { data } = await supabase.storage.from("question-images").createSignedUrls(paths, 60 * 60 * 3);
    for (const s of data ?? []) if (s.path && s.signedUrl) signed.set(s.path, s.signedUrl);
  }

  const random = seededRandom(`${studentId}:${quiz.id}`);
  const ordered = [...quiz.questions].sort((a, b) => a.position - b.position);

  const questions: QuizQuestion[] = shuffle(ordered, random).map((q) =>
    q.kind === "mc"
      ? {
          id: q.id,
          kind: "mc",
          prompt: q.prompt,
          passage: q.passage,
          image:
            q.image_path && signed.get(q.image_path)
              ? { url: signed.get(q.image_path)!, alt: q.image_alt ?? "" }
              : null,
          options: shuffle(
            [...q.options].sort((a, b) => a.position - b.position).map(({ id, text }) => ({ id, text })),
            random,
          ),
        }
      : { id: q.id, kind: "essay", prompt: q.prompt, passage: q.passage, hint: q.hint },
  );

  return {
    id: quiz.id,
    title: quiz.title,
    deadline: quiz.deadline,
    isPastDeadline: Date.now() > new Date(quiz.deadline).getTime(),
    questions,
    firstSubmission: submission
      ? { submittedAt: submission.submitted_at as string, isLate: submission.is_late as boolean }
      : null,
  };
}
