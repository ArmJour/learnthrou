// PROTOTYPE ONLY. Stand-in illustration for an image question (FR-11).

export function LakeScene({ alt }: { alt: string }) {
  return (
    <svg viewBox="0 0 320 170" role="img" aria-label={alt} className="block h-auto w-full">
      <rect width="320" height="170" fill="#dfe7ff" />
      <circle cx="252" cy="40" r="18" fill="#ffe45e" />
      <path d="M0 92 L48 58 L86 80 L132 44 L184 82 L228 60 L282 86 L320 70 V110 H0 Z" fill="#8fa4e3" />
      <path d="M0 102 L60 80 L110 96 L170 74 L240 98 L320 84 V116 H0 Z" fill="#5f78c9" />
      <rect y="108" width="320" height="62" fill="#2346d8" />
      <path d="M0 124 H320 M0 140 H320 M0 156 H320" stroke="#4a68e6" strokeWidth="2" strokeDasharray="14 18" />
      <ellipse cx="160" cy="124" rx="70" ry="13" fill="#3e9b6a" />
      <path d="M104 122 Q132 100 160 104 Q190 100 214 122 Z" fill="#53b47f" />
      <path d="M148 106 v-10 m-6 4 l6-6 6 6" stroke="#18215a" strokeWidth="2" fill="none" />
    </svg>
  );
}
