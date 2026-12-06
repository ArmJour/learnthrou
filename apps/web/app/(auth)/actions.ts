"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = {
  error?: string;
  /** Values to put back in the form after an error. Passwords are never returned. */
  values?: Record<string, string>;
};

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function logIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password.", values: { email } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      error: "That email and password don't match an account. Check them and try again.",
      values: { email },
    };
  }
  redirect("/sessions");
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    classCode: text(formData, "classCode"),
  };
  const password = String(formData.get("password") ?? "");

  if (!values.name) return { error: "Enter your full name.", values };
  if (values.name.length > 80) return { error: "Your name can be up to 80 characters.", values };
  if (!values.email.includes("@")) return { error: "Enter a valid email address.", values };
  if (password.length < 8) return { error: "Your password needs at least 8 characters.", values };
  if (!values.classCode) return { error: "Enter the class code from your teacher.", values };

  const supabase = await createClient();

  // Friendly check first. The database enforces the code again on sign-up.
  const { data: codeOk, error: codeErr } = await supabase.rpc("class_code_matches", {
    p_code: values.classCode,
  });
  if (codeErr) return { error: "Sign-up isn't available right now. Try again in a minute.", values };
  if (!codeOk) return { error: "That class code isn't right. Check it with your teacher.", values };

  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password,
    options: { data: { display_name: values.name, class_code: values.classCode } },
  });

  if (error) {
    if (error.code === "user_already_exists") {
      return { error: "An account with this email already exists. Log in instead.", values };
    }
    if (error.code === "weak_password") {
      return { error: "Choose a stronger password: at least 8 characters, not easy to guess.", values };
    }
    return { error: "Your account couldn't be created. Check your details and try again.", values };
  }

  if (!data.session) {
    // Happens only if "Confirm email" is switched on in Supabase.
    return { error: "Check your email to confirm your account, then log in.", values };
  }

  redirect("/sessions");
}

/** FR-27: one tap into the shared Demo account. Credentials stay on the server. */
export async function logInAsDemo(): Promise<AuthFormState> {
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (!email || !password) {
    return { error: "The demo account isn't set up yet." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "The demo account isn't working right now. Try again in a minute." };
  redirect("/sessions");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
