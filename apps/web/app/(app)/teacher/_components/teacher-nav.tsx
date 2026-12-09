"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/teacher", label: "Results", match: (p: string) => p === "/teacher" || p.startsWith("/teacher/quizzes") },
  { href: "/teacher/sessions", label: "Sessions", match: (p: string) => p.startsWith("/teacher/sessions") },
  { href: "/teacher/class-code", label: "Class code", match: (p: string) => p.startsWith("/teacher/class-code") },
];

export function TeacherNav() {
  const path = usePathname();
  return (
    <nav aria-label="Teacher" className="border-b-2 border-rule">
      <ul className="mx-auto flex max-w-2xl flex-wrap gap-x-2 px-2">
        {LINKS.map((l) => {
          const current = l.match(path);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={current ? "page" : undefined}
                className="flex min-h-12 items-center px-2 font-bold text-ink-soft aria-[current=page]:text-ink"
              >
                <span className="hl" data-on={current}>
                  {l.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
