// PROTOTYPE ONLY.
import type { Quiz } from "./_parts/quiz-state";

export type VariantProps = {
  quiz: Quiz;
  largeText: boolean;
  toggleLargeText: () => void;
};
