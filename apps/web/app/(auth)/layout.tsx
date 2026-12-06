export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col px-5 pt-12 pb-16">
      <p className="text-2xl font-extrabold">
        <span className="hl" data-on="true">
          learnthrou
        </span>
      </p>
      {children}
    </main>
  );
}
