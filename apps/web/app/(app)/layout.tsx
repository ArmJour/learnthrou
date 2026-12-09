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
      <header>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 px-5 py-3">
          <Link href="/sessions" className="flex min-h-11 items-center font-marker text-2xl font-extrabold">
            learn<span className="ml-0.5 rounded-[0.3em_0.5em_0.3em_0.6em] bg-hl px-1">throu</span>
          </Link>
          <div className="flex items-center gap-2">
            {profile?.role === "teacher" && (
              <Link href="/teacher" className="flex min-h-11 items-center rounded-full px-2 font-bold text-pen underline-offset-4 hover:underline">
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
              <button type="submit" className="min-h-11 rounded-full px-3 font-bold text-pen underline-offset-4 hover:underline">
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
