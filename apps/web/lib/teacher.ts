import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Call at the top of every /teacher page. Students get a 404 so the page does
 * not reveal that it exists. The database is still the real guard: results and
 * answer keys are refused to anyone but the Teacher by row level security.
 */
export async function requireTeacher() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.claims.sub).single();
  if (profile?.role !== "teacher") notFound();

  return supabase;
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
