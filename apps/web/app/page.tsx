import { redirect } from "next/navigation";

// The proxy sends visitors to /login or /sessions before this runs.
export default function Home() {
  redirect("/sessions");
}
