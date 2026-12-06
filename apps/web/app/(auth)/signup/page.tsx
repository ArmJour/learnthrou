import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create an account | learnthrou" };

export default function SignupPage() {
  return (
    <>
      <h1 className="mt-10 text-4xl font-extrabold">Create your account</h1>
      <SignupForm />
      <p className="mt-6 text-lg">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-pen underline underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
