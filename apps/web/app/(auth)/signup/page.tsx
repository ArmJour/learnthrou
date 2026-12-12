import type { Metadata } from "next";
import Link from "next/link";
import { LinkPending } from "@/components/pending";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create an account | learnthrou" };

export default function SignupPage() {
  return (
    <>
      <h1 className="mt-8 text-5xl leading-tight font-extrabold text-balance">
        <span className="sweep">Create your account</span>
      </h1>
      <SignupForm />
      <p className="mt-6 text-lg">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-pen underline underline-offset-4">
          Log in
          <LinkPending />
        </Link>
      </p>
    </>
  );
}
