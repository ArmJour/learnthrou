/** Shown the moment a link is pressed, until the page's data arrives. */
export function PageLoading({ className = "max-w-2xl px-4 pt-8" }: { className?: string }) {
  return (
    <main className={`mx-auto pb-16 ${className}`}>
      <p role="status" className="sr-only">
        Loading…
      </p>
      <div aria-hidden className="animate-pulse motion-reduce:animate-none">
        <div className="h-12 w-3/5 rounded-2xl bg-rule" />
        <div className="mt-5 h-6 w-4/5 rounded-xl bg-rule" />
        <div className="mt-10 flex flex-col gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-2xl border-2 border-rule bg-white" />
          ))}
        </div>
      </div>
    </main>
  );
}
