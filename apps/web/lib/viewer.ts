import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// cache() lasts for one page render, so the layout, the page and its metadata
// share one answer instead of each asking the database again.

/** The logged-in user's token claims, or null. */
export const getClaims = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ?? null;
});

/** The logged-in user's profile, or null. */
export const getProfile = cache(async () => {
  const claims = await getClaims();
  if (!claims) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("display_name, role, is_demo")
    .eq("id", claims.sub)
    .single();
  return data;
});
