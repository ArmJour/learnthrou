import Link from "next/link";
import { redirect } from "next/navigation";
import { logOut } from "@/app/(auth)/actions";
import { LargeTextToggle } from "@/components/large-text";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, role, is_demo")
    .eq("id", data.claims.sub)
    .single();

  return (
    <>
      <header className="border-b-2 border-rule">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
          <Link href="/sessions" className="flex min-h-11 items-center text-xl font-extrabold">
            learnthrou
          </Link>
          <div className="flex items-center gap-2">
            {profile?.role === "teacher" && (
              <Link href="/teacher" className="flex min-h-11 items-center rounded-full px-2 font-bold text-pen">
                Teacher
              </Link>
            )}
            <span className="hidden text-ink-soft sm:inline">
              {profile?.is_demo ? "Demo student" : profile?.display_name}
            </span>
            {/* The worksheet has its own pinned toggle; avoid showing two. */}
            <div className="[body:has([data-worksheet])_&]:hidden">
              <LargeTextToggle />
            </div>
            <form action={logOut}>
              <button type="submit" className="min-h-11 rounded-full px-3 font-bold text-pen">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
