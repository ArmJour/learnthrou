import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "@/lib/teacher";
import { SessionForm } from "../../_components/forms";

export const metadata: Metadata = { title: "New session | learnthrou" };

export default async function NewSessionPage() {
  const supabase = await createClient();
  const [{ data: last }] = await Promise.all([
    supabase
      .from("sessions")
      .select("position")
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle(),
    requireTeacher(),
  ]);

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16">
      <Link href="/teacher/sessions" className="inline-flex min-h-11 items-center font-bold text-pen">
        <span aria-hidden className="mr-1">‹</span>All sessions
        <LinkPending />
      </Link>
      <h1 className="mt-4 text-4xl font-extrabold">New session</h1>
      <p className="mt-2 text-lg text-ink-soft">After creating it you can add slides and a quiz.</p>
      <div className="mt-8">
        <SessionForm sessionId={null} defaults={{ position: (last?.position ?? 0) + 1, title: "", summary: "" }} />
      </div>
    </main>
  );
}
