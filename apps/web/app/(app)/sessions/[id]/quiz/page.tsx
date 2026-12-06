import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loadQuizForStudent } from "@/lib/quiz";
import { Worksheet } from "./worksheet";

export const metadata: Metadata = { title: "Quiz | learnthrou" };

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");
  const userId = auth.claims.sub;

  const [{ data: session }, { data: profile }, quiz] = await Promise.all([
    supabase.from("sessions").select("id, position, title").eq("id", id).maybeSingle(),
    supabase.from("profiles").select("is_demo").eq("id", userId).single(),
    loadQuizForStudent(id, userId),
  ]);
  if (!session || !quiz) notFound();

  // Every visitor on the shared Demo account gets a fresh First attempt.
  const forStudent = profile?.is_demo ? { ...quiz, firstSubmission: null } : quiz;

  return (
    <Worksheet
      quiz={forStudent}
      sessionHref={`/sessions/${session.id}`}
      sessionLabel={`Session ${session.position}: ${session.title}`}
      draftKey={`learnthrou:draft:${userId}:${quiz.id}`}
    />
  );
}
