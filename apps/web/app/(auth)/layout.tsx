import { Wordmark } from "@/components/wordmark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col px-5 pt-12 pb-16">
      <p>
        <Wordmark className="text-3xl" />
      </p>
      {children}
    </main>
  );
}
