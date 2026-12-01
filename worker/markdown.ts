// Markdown for AI agents. pyo.dev is files (wrangler.jsonc's assets), and
// this Worker runs in front of three of its paths only: "/", "/docs" and
// "/docs/*". A request there that asks for Markdown (Accept: text/markdown)
// gets the page's Markdown, which the build already writes
// (scripts/write-index-files.ts): llms.txt for the home page, and
// /md/<page>.md for a docs page. Every other request gets the page's file
// as before. It never runs for an install script: those paths aren't in
// run_worker_first, and worker/markdown.test.ts holds that list.
//
// index.ts is the Worker. Its file may export handlers only, so what the
// build and the tests also use is here.

/** The home page's Link header (also in the build's _headers). */
export const HOME_LINK =
  '</.well-known/api-catalog>; rel="api-catalog", </openapi.json>; rel="service-desc"; type="application/json", </docs/api>; rel="service-doc", </llms.txt>; rel="describedby"; type="text/plain"';

/** Where a page's Markdown is, or null for a path that has none. */
export function markdownPath(pathname: string): string | null {
  const p = pathname.replace(/\/+$/, "");
  if (p === "") return "/llms.txt";
  if (p === "/docs") return "/md/index.md";
  if (p.startsWith("/docs/")) return `/md/${p.slice("/docs/".length)}.md`;
  return null;
}

/**
 * Whether the request wants Markdown: text/markdown is in Accept, not
 * refused (q=0), and not ranked below text/html. Browsers never list it.
 */
export function wantsMarkdown(accept: string | null): boolean {
  const q = (type: string): number | null => {
    for (const part of (accept ?? "").split(",")) {
      const [name, ...params] = part.split(";").map((s) => s.trim().toLowerCase());
      if (name !== type) continue;
      const given = params.find((p) => p.startsWith("q="));
      const n = given ? Number(given.slice(2)) : 1;
      return Number.isFinite(n) ? n : 0;
    }
    return null;
  };
  const md = q("text/markdown");
  return md !== null && md > 0 && md >= (q("text/html") ?? 0);
}
