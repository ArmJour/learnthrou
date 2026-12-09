import { requireTeacher } from "@/lib/teacher";
import { TeacherNav } from "./_components/teacher-nav";

/** Teacher pages. Each page also calls requireTeacher(): a layout alone is not a guard. */
export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  await requireTeacher();
  return (
    <>
      <TeacherNav />
      {children}
    </>
  );
}
