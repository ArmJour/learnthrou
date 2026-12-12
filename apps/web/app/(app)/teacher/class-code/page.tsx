import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "@/lib/teacher";
import { ClassCodeForm } from "../_components/forms";

export const metadata: Metadata = { title: "Class code | learnthrou" };

export default async function ClassCodePage() {
  const supabase = await createClient();
  const [{ data }] = await Promise.all([
    supabase.from("class_settings").select("class_code").maybeSingle(),
    requireTeacher(),
  ]);

  return (
    <main className="mx-auto max-w-2xl px-4 pt-8 pb-16">
      <h1 className="text-4xl font-extrabold">Class code</h1>
      <p className="mt-2 max-w-[65ch] text-lg text-ink-soft">
        Only people with this code can create a student account. Give it to your class, and change it if it reaches
        people outside the class.
      </p>
      <div className="mt-8">
        <ClassCodeForm current={data?.class_code ?? ""} />
      </div>
    </main>
  );
}
