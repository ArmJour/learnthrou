import type { Metadata } from "next";
import Link from "next/link";
import { DemoButton, LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in | learnthrou" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mt-10 text-4xl font-extrabold">Log in</h1>
      <LoginForm />
      <p className="mt-6 text-lg">
        New here?{" "}
        <Link href="/signup" className="font-bold text-pen underline underline-offset-4">
          Create an account
        </Link>
      </p>

      <section aria-labelledby="demo-heading" className="mt-12 border-t-2 border-rule pt-8">
        <h2 id="demo-heading" className="text-xl font-extrabold">
          Visiting the launch?
        </h2>
        <p className="mt-1 text-lg text-ink-soft">Look around as a student, no account needed.</p>
        <DemoButton />
      </section>
    </>
  );
}
