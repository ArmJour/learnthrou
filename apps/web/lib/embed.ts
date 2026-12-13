/**
 * Slides links. The session page shows each Material in a frame, and Google
 * Slides, Canva and Genially all refuse to be shown inside another site unless
 * the link is their embed form. These functions turn what a Teacher pastes into
 * that form, or explain what to copy instead.
 */

export type EmbedLink = { url: string } | { error: string };

const NOT_A_LINK = "Paste the full link, starting with https://.";
const CANVA_HOW = "In Canva, choose Share, then More, then Embed, and copy the smart embed link.";
const CANVA_EDIT = `That is a link for editing the Canva design, which students can't open. ${CANVA_HOW}`;
const CANVA_OTHER = `That Canva link can't be shown on the session page. ${CANVA_HOW}`;
const CANVA_SHORT = `That Canva short link didn't open. ${CANVA_HOW}`;
const GENIALLY_EDIT =
  "That is a link for editing the Genially, which students can't open. In Genially, choose Share, then copy the link under Link.";

/** Everything a Teacher might paste, Canva short links included. */
export async function embedLinkFor(input: string): Promise<EmbedLink> {
  const url = parseHttps(input);
  if (!url) return { error: NOT_A_LINK };
  if (url.hostname.toLowerCase() !== "canva.link") return toEmbedLink(url.toString());

  const full = await followCanvaShortLink(url);
  return full ? toEmbedLink(full) : { error: CANVA_SHORT };
}

/** Rewrites a full link into its embed form. No network access. */
export function toEmbedLink(input: string): EmbedLink {
  const url = parseHttps(input);
  if (!url) return { error: NOT_A_LINK };
  url.hash = "";
  const host = url.hostname.toLowerCase();

  // Google Slides: "Publish to web" links, or editor links to a deck that
  // anyone with the link can view.
  if (host === "docs.google.com" && url.pathname.startsWith("/presentation/")) {
    const published = url.pathname.startsWith("/presentation/d/e/");
    url.pathname = url.pathname.replace(/\/(pub|pubhtml|edit|view|preview|present)?\/?$/, "/embed");
    if (!published) url.search = "";
    return { url: url.toString() };
  }

  // Canva: /design/<design id>/<share token>/(view|watch|edit). Only
  // /view?embed may be shown in a frame. An edit link's token is for editors,
  // so it is refused rather than guessed at.
  if (host === "www.canva.com" || host === "canva.com") {
    const m = url.pathname.match(/^\/design\/([\w-]+)\/([\w-]+)\/(view|watch|edit)\/?$/);
    if (!m) return { error: CANVA_OTHER };
    if (m[3] === "edit") return { error: CANVA_EDIT };
    return { url: `https://www.canva.com/design/${m[1]}/${m[2]}/view?embed` };
  }

  // Genially: view links can be shown as they are; editor links can't.
  if (host === "app.genially.com" || host === "app.genial.ly") return { error: GENIALLY_EDIT };

  return { url: url.toString() };
}

function parseHttps(input: string): URL | null {
  try {
    const url = new URL(input.trim());
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/**
 * Asks canva.link where a short link points, without following it further.
 * Only canva.link is ever contacted, and only a canva.com answer is accepted.
 */
async function followCanvaShortLink(url: URL): Promise<string | null> {
  try {
    const res = await fetch(`https://canva.link${url.pathname}`, {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const location = res.headers.get("location");
    if (!location) return null;
    const target = new URL(location, "https://canva.link");
    const host = target.hostname.toLowerCase();
    return target.protocol === "https:" && (host === "www.canva.com" || host === "canva.com") ? target.toString() : null;
  } catch {
    return null;
  }
}
