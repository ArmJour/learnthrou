"use client";

import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/teacher", label: "Results", match: (p: string) => p === "/teacher" || p.startsWith("/teacher/quizzes") },
  { href: "/teacher/sessions", label: "Sessions", match: (p: string) => p.startsWith("/teacher/sessions") },
  { href: "/teacher/class-code", label: "Class code", match: (p: string) => p.startsWith("/teacher/class-code") },
];

export function TeacherNav() {
  const path = usePathname();
  return (
    <nav aria-label="Teacher" className="mx-auto max-w-2xl px-4 pt-4">
      <ul className="flex flex-wrap gap-2 border-b-2 border-ink pb-4">
        {LINKS.map((l) => {
          const current = l.match(path);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={current ? "page" : undefined}
                className="flex min-h-11 items-center rounded-full border-2 border-ink bg-white px-4 font-bold shadow-pop-sm aria-[current=page]:bg-hl"
              >
                {l.label}
                <LinkPending />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
