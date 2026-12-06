"use server";

import { createClient } from "@/lib/supabase/server";

export type Answers = Record<string, { option_id: string } | { essay_text: string }>;

export type SubmitResult =
  | { ok: true; first: boolean; submittedAt: string; isLate: boolean }
  | { ok: false; error: string };

/** Sends an Attempt. The database records the time and keeps only the First attempt. */
export async function submitQuiz(quizId: string, answers: Answers): Promise<SubmitResult> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) return { ok: false, error: "You've been logged out. Log in again, then submit." };

  const { data, error } = await supabase.rpc("submit_quiz", { p_quiz_id: quizId, p_answers: answers });
  const row = Array.isArray(data) ? data[0] : null;
  if (error || !row) {
    return { ok: false, error: "Your answers weren't sent. Check your connection and try again." };
  }
  return { ok: true, first: row.first, submittedAt: row.submitted_at, isLate: row.is_late };
}
