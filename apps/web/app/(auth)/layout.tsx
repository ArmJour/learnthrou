import { SampleQuestion } from "@/components/sample-question";
import { Wordmark } from "@/components/wordmark";

/** The form on the left; on wide screens, a question to try on the right. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="mx-auto flex w-full max-w-md flex-col px-5 pt-10 pb-16 lg:justify-center lg:py-12">
        <p>
          <Wordmark className="text-3xl" />
        </p>
        {children}
      </main>
      <aside aria-labelledby="sample-heading" className="hidden border-l-2 border-ink bg-butter lg:block">
        {/* Stays in view beside the long sign-up form. */}
        <div className="sticky top-0 flex min-h-dvh flex-col justify-center px-10 py-12 xl:px-16">
          <SampleQuestion />
        </div>
      </aside>
    </div>
  );
}
