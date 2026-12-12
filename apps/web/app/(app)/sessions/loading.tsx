/** The shape of the Sessions page, shown until its data arrives. */
export default function Loading() {
  return (
    <main className="notebook min-h-[calc(100dvh-4.25rem)] pb-20">
      <p role="status" className="sr-only">
        Loading…
      </p>
      <div aria-hidden className="mx-auto max-w-7xl animate-pulse px-5 pt-5 motion-reduce:animate-none lg:pt-8">
        <div className="h-16 w-64 rounded-2xl bg-rule" />
        <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="h-64 rounded-3xl bg-rule" />
          <div className="h-40 rounded-3xl border-2 border-rule bg-white lg:h-64" />
        </div>
        <div className="mt-14 grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-60 rounded-3xl border-2 border-rule bg-white" />
          ))}
        </div>
      </div>
    </main>
  );
}
