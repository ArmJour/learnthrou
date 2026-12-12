import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { getClaims, getProfile } from "@/lib/viewer";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!(await getClaims())) redirect("/login");
  const profile = await getProfile();

  return (
    <>
      <AppHeader
        name={profile?.is_demo ? "Demo student" : (profile?.display_name ?? null)}
        isTeacher={profile?.role === "teacher"}
      />
      {children}
    </>
  );
}
