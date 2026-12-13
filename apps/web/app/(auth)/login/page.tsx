import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { DemoButton, LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in | learnthrou" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mt-8 text-5xl font-extrabold">
        <span className="sweep">Log in</span>
      </h1>

      {/* Above the form, so event visitors on a phone see it without scrolling. */}
      <section aria-labelledby="demo-heading" className="mt-7 rounded-3xl border-2 border-ink bg-mint p-5 shadow-pop">
        <h2 id="demo-heading" className="text-2xl font-extrabold">
          Visiting the launch?
        </h2>
        <p className="mt-1 text-lg">Look around as a student, no account needed.</p>
        <DemoButton />
      </section>

      <LoginForm />
      <p className="mt-6 text-lg">
        New here?{" "}
        <Link href="/signup" className="font-bold text-pen underline underline-offset-4">
          Create an account
          <LinkPending />
        </Link>
      </p>
    </>
  );
}
