import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loadQuizForStudent } from "@/lib/quiz";
import { getClaims, getProfile } from "@/lib/viewer";
import { Worksheet } from "./worksheet";

export const metadata: Metadata = { title: "Quiz | learnthrou" };

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const claims = await getClaims();
  if (!claims) redirect("/login");
  const userId = claims.sub;
  const supabase = await createClient();

  const [{ data: session }, profile, quiz] = await Promise.all([
    supabase.from("sessions").select("id, position, title").eq("id", id).maybeSingle(),
    getProfile(),
    loadQuizForStudent(id, userId),
  ]);
  if (!session || !quiz) notFound();

  // Every visitor on the shared Demo account gets a fresh First attempt.
  const forStudent = profile?.is_demo ? { ...quiz, firstSubmission: null } : quiz;

  // Unsent answers are saved on the phone per person. The shared Demo account also
  // scopes them to this login, so each press of the demo button starts blank and
  // the previous visitor's demo answers are cleared.
  const draftOwner = `learnthrou:draft:${userId}:`;
  const draftKey = profile?.is_demo
    ? `${draftOwner}${claims.session_id}:${quiz.id}`
    : `${draftOwner}${quiz.id}`;

  return (
    <Worksheet
      quiz={forStudent}
      sessionHref={`/sessions/${session.id}`}
      sessionLabel={`Session ${session.position}: ${session.title}`}
      draftKey={draftKey}
      clearOtherDrafts={profile?.is_demo ? draftOwner : undefined}
    />
  );
}
