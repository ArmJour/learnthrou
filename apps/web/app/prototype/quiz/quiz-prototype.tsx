"use client";

// PROTOTYPE ONLY. Holds state shared across variants so flipping keeps answers.

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { useQuiz } from "./_parts/quiz-state";
import { VariantA, name as nameA } from "./variant-a";
import { VariantB, name as nameB } from "./variant-b";
import { VariantC, name as nameC } from "./variant-c";

const variants = [
  { key: "A", name: nameA },
  { key: "B", name: nameB },
  { key: "C", name: nameC },
];

export function QuizPrototype() {
  const params = useSearchParams();
  const raw = (params.get("variant") ?? "A").toUpperCase();
  const variant = variants.some((v) => v.key === raw) ? raw : "A";
  const quiz = useQuiz(params.get("late") === "1");
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("large-text", largeText);
  }, [largeText]);

  const props = { quiz, largeText, toggleLargeText: () => setLargeText((v) => !v) };

  return (
    <>
      {variant === "A" && <VariantA {...props} />}
      {variant === "B" && <VariantB {...props} />}
      {variant === "C" && <VariantC {...props} />}
      <PrototypeSwitcher variants={variants} current={variant} />
    </>
  );
}
