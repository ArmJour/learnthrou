// PROTOTYPE ONLY. Three variants of the student quiz screen (phone first),
// switchable via ?variant=A|B|C on the throwaway /prototype/quiz route.
// Add &late=1 to see the after-deadline state. Nothing is saved.

import { Suspense } from "react";
import type { Metadata } from "next";
import { QuizPrototype } from "./quiz-prototype";

export const metadata: Metadata = { title: "Quiz prototype | learnthrou" };

export default function Page() {
  return (
    <Suspense>
      <QuizPrototype />
    </Suspense>
  );
}
