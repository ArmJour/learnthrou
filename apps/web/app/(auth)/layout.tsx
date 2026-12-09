export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col px-5 pt-12 pb-16">
      <p className="font-marker text-3xl font-extrabold">
        learn<span className="ml-0.5 rounded-[0.3em_0.5em_0.3em_0.6em] bg-hl px-1">throu</span>
      </p>
      {children}
    </main>
  );
}
