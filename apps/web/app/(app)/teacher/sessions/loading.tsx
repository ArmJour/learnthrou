import { PageLoading } from "@/components/page-loading";

// [id] has no loading.tsx of its own on purpose: links back to "#quiz" would
// look for the quiz while only the placeholder is on screen, and miss it.
export default function Loading() {
  return <PageLoading />;
}
