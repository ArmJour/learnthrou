import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getClaims, getProfile } from "@/lib/viewer";

/**
 * Call at the top of every /teacher page. Students get a 404 so the page does
 * not reveal that it exists. The database is still the real guard: results and
 * answer keys are refused to anyone but the Teacher by row level security.
 *
 * To save a round trip, run it in the same Promise.all as the page's first
 * queries: if the check fails, the page stops and their results are dropped.
 */
export async function requireTeacher() {
  if (!(await getClaims())) redirect("/login");
  if ((await getProfile())?.role !== "teacher") notFound();
}

/** One row of the quiz_results view (First attempts only, Demo account left out). */
export type ResultRow = {
  quiz_id: string;
  submission_id: string;
  student_id: string;
  display_name: string;
  submitted_at: string;
  is_late: boolean;
  mc_correct: number;
  mc_total: number;
};

export function byName(a: { display_name: string }, b: { display_name: string }) {
  return a.display_name.localeCompare(b.display_name, "en", { sensitivity: "base" });
}

/**
 * For Server Functions: the Supabase client if the caller is the Teacher,
 * otherwise null. Every teacher action calls this first, because an action
 * can be called without going through the page that shows it.
 */
export async function teacherForAction() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.claims.sub).single();
  return profile?.role === "teacher" ? supabase : null;
}
