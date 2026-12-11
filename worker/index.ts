// pyo.dev's Worker: Markdown for a request that asks for it (markdown.ts).
import { HOME_LINK, markdownPath, wantsMarkdown } from "./markdown";

type Env = { ASSETS: { fetch(input: Request): Promise<Response> } };

/** The about page moved to upset.dev. */
const ABOUT = "https://upset.dev/about";

/** The response with these headers set, and Accept in Vary. */
function withHeaders(res: Response, set: Record<string, string>): Response {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(set)) out.headers.set(k, v);
  out.headers.append("Vary", "Accept");
  return out;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const home = url.pathname === "/";
    // Old links to /about follow it to upset.dev. A `public/_redirects`
    // would do it too, but the release scripts refuse one (publish.ts):
    // they decide how pyo.dev answers for the scripts.
    if (url.pathname.replace(/\/$/, "") === "/about") {
      return withHeaders(Response.redirect(ABOUT, 301), {
        "X-Content-Type-Options": "nosniff",
      });
    }
    const path = markdownPath(url.pathname);
    if (path && (request.method === "GET" || request.method === "HEAD") && wantsMarkdown(request.headers.get("Accept"))) {
      const md = await env.ASSETS.fetch(new Request(new URL(path, url), request));
      // A page with no Markdown (a 404) gets what a browser gets.
      if (md.status === 200 || md.status === 304) {
        return withHeaders(md, {
          "Content-Type": "text/markdown; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
          ...(home ? { Link: HOME_LINK } : {}),
        });
      }
    }
    const page = await env.ASSETS.fetch(request);
    return withHeaders(page, { "X-Content-Type-Options": "nosniff", ...(home ? { Link: HOME_LINK } : {}) });
  },
};
