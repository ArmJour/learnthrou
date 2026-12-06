// PROTOTYPE ONLY. Sample session and quiz, held in memory.

export type Option = { id: string; text: string };

export type Question =
  | {
      id: string;
      kind: "mc";
      prompt: string;
      passage?: string;
      image?: { scene: "lake"; alt: string };
      options: Option[];
      correct: string; // never shown to students (FR-16)
    }
  | {
      id: string;
      kind: "essay";
      prompt: string;
      hint?: string;
    };

export const session = {
  number: 3,
  title: "Describing places",
  quizTitle: "Descriptive text check",
  deadline: "Friday 12 December, 23:59",
};

const toba =
  "Lake Toba is the largest volcanic lake in the world. It lies in North Sumatra and is about 100 kilometres long. In the middle of the lake sits Samosir Island, home of the Batak Toba people.";

export const questions: Question[] = [
  {
    id: "q1",
    kind: "mc",
    prompt: "Look at the picture. Which sentence describes it best?",
    image: {
      scene: "lake",
      alt: "A wide blue lake with a green island in the middle and hills behind it under a clear sky.",
    },
    options: [
      { id: "a", text: "A wide lake surrounds a green island, with hills in the distance." },
      { id: "b", text: "A busy street is full of cars and tall buildings." },
      { id: "c", text: "A small river runs through a sandy desert." },
      { id: "d", text: "Snow covers a flat field with no trees." },
    ],
    correct: "a",
  },
  {
    id: "q2",
    kind: "mc",
    prompt: "What is the main purpose of this text?",
    passage: toba,
    options: [
      { id: "a", text: "To describe a particular place" },
      { id: "b", text: "To tell a story about the past" },
      { id: "c", text: "To explain how a volcano erupts" },
      { id: "d", text: "To persuade readers to visit Sumatra" },
    ],
    correct: "a",
  },
  {
    id: "q3",
    kind: "mc",
    prompt: "Which part of a descriptive text introduces the thing being described?",
    options: [
      { id: "a", text: "Identification" },
      { id: "b", text: "Description" },
      { id: "c", text: "Resolution" },
      { id: "d", text: "Orientation" },
    ],
    correct: "a",
  },
  {
    id: "q4",
    kind: "mc",
    prompt: "Choose the word that completes the sentence: “The Komodo dragon has ___ claws that help it dig.”",
    options: [
      { id: "a", text: "sharp" },
      { id: "b", text: "sharply" },
      { id: "c", text: "sharpen" },
      { id: "d", text: "sharpness" },
    ],
    correct: "a",
  },
  {
    id: "q5",
    kind: "mc",
    prompt: "Descriptive texts usually use the simple present tense. Which sentence follows this?",
    options: [
      { id: "a", text: "Borobudur stands on a hill in Central Java." },
      { id: "b", text: "Borobudur was standing on a hill in Central Java." },
      { id: "c", text: "Borobudur will stand on a hill in Central Java." },
      { id: "d", text: "Borobudur had stood on a hill in Central Java." },
    ],
    correct: "a",
  },
  {
    id: "q6",
    kind: "mc",
    prompt: "Choose the word that completes the sentence: “Our school library is quiet and ___.”",
    options: [
      { id: "a", text: "spacious" },
      { id: "b", text: "spaciously" },
      { id: "c", text: "space" },
      { id: "d", text: "spacing" },
    ],
    correct: "a",
  },
  {
    id: "q7",
    kind: "essay",
    prompt: "Describe your favourite place at school.",
    hint: "Write at least three sentences: what it looks like, what you can hear there, and why you like it.",
  },
  {
    id: "q8",
    kind: "essay",
    prompt: "Describe a person you admire.",
    hint: "Include how they look and what their personality is like.",
  },
];

export const appreciation = [
  "Good job!",
  "Perfect!",
  "Excellent!",
  "Well done!",
  "Great work!",
  "Nice going!",
];

// FR-12: each student gets their own order. Seeded so server and client agree.
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function quizFor(studentSeed: number): Question[] {
  const rand = seeded(studentSeed);
  return shuffle(questions, rand).map((q) =>
    q.kind === "mc" ? { ...q, options: shuffle(q.options, rand) } : q,
  );
}
