import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { headers } from "../scripts/release-scripts/publish";
import worker from "./index";
import { HOME_LINK, markdownPath, wantsMarkdown } from "./markdown";

/** A site of these files. A path with none answers 404, as pyo.dev does. */
const site = (files: Record<string, [type: string, body: string]>) => ({
  asked: [] as string[],
  fetch(req: Request) {
    const path = new URL(req.url).pathname;
    this.asked.push(path);
    const f = files[path];
    return Promise.resolve(
      f
        ? new Response(f[1], { headers: { "Content-Type": f[0], ETag: `"${path}"` } })
        : new Response("not found", { status: 404, headers: { "Content-Type": "text/html" } }),
    );
  },
});
const pages = {
  "/": ["text/html", "<h1>home</h1>"],
  "/llms.txt": ["text/plain", "# Pyo"],
  "/docs": ["text/html", "<h1>docs</h1>"],
  "/md/index.md": ["text/markdown", "# Introduction"],
  "/docs/cli/ci": ["text/html", "<h1>ci</h1>"],
  "/md/cli/ci.md": ["text/markdown", "# Deploy from CI"],
  "/docs/old": ["text/html", "<h1>old</h1>"],
} satisfies Record<string, [string, string]>;
const get = (path: string, accept?: string, method = "GET") =>
  new Request(`https://pyo.dev${path}`, { method, headers: accept ? { Accept: accept } : {} });

test("a page's Markdown is the file the build wrote for it", () => {
  expect(markdownPath("/")).toBe("/llms.txt");
  expect(markdownPath("/docs")).toBe("/md/index.md");
  expect(markdownPath("/docs/")).toBe("/md/index.md");
  expect(markdownPath("/docs/cli/ci")).toBe("/md/cli/ci.md");
  for (const none of ["/pricing", "/install.sh", "/v/0.53.0/install.sh", "/docsx", "/md/cli.md"]) {
    expect(markdownPath(none)).toBeNull();
  }
});

test("Markdown is for a request that asks for it, and no browser does", () => {
  for (const yes of ["text/markdown", "text/markdown, text/html", "text/html;q=0.8, text/markdown", "TEXT/Markdown;q=0.5, */*;q=0.1"]) {
    expect(wantsMarkdown(yes)).toBe(true);
  }
  const chrome = "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8";
  for (const no of [null, "", "*/*", chrome, "text/html, text/markdown;q=0.5", "text/markdown;q=0", "text/markdownx"]) {
    expect(wantsMarkdown(no)).toBe(false);
  }
});

test("a docs page answers in Markdown when asked, and as a page otherwise", async () => {
  const assets = site(pages);
  const md = await worker.fetch(get("/docs/cli/ci", "text/markdown"), { ASSETS: assets });
  expect(md.status).toBe(200);
  expect(md.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
  expect(md.headers.get("Vary")).toBe("Accept");
  expect(md.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(md.headers.get("Link")).toBeNull();
  expect(await md.text()).toBe("# Deploy from CI");
  expect(assets.asked).toEqual(["/md/cli/ci.md"]);

  const html = await worker.fetch(get("/docs/cli/ci", "text/html,*/*;q=0.8"), { ASSETS: assets });
  expect(html.headers.get("Content-Type")).toBe("text/html");
  expect(html.headers.get("Vary")).toBe("Accept");
  expect(await html.text()).toBe("<h1>ci</h1>");
  expect(await (await worker.fetch(get("/docs", "text/markdown"), { ASSETS: assets })).text()).toBe("# Introduction");
});

test("the home page answers with llms.txt, and names the API either way", async () => {
  const assets = site(pages);
  const md = await worker.fetch(get("/", "text/markdown, text/html;q=0.9"), { ASSETS: assets });
  expect(md.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
  expect(md.headers.get("Link")).toBe(HOME_LINK);
  expect(await md.text()).toBe("# Pyo");
  const html = await worker.fetch(get("/"), { ASSETS: assets });
  expect(html.headers.get("Link")).toBe(HOME_LINK);
  expect(await html.text()).toBe("<h1>home</h1>");
  // The same value as the build's _headers gives the home page.
  expect(headers([])).toContain(`/\n  Link: ${HOME_LINK}\n`);
});

test("a page with no Markdown, and a POST, get what a browser gets", async () => {
  const assets = site(pages);
  const old = await worker.fetch(get("/docs/old", "text/markdown"), { ASSETS: assets });
  expect(old.headers.get("Content-Type")).toBe("text/html");
  expect(await old.text()).toBe("<h1>old</h1>");
  const missing = await worker.fetch(get("/docs/nope", "text/markdown"), { ASSETS: assets });
  expect(missing.status).toBe(404);
  assets.asked.length = 0;
  await worker.fetch(get("/docs/cli/ci", "text/markdown", "POST"), { ASSETS: assets });
  expect(assets.asked).toEqual(["/docs/cli/ci"]);
});

test("the Worker runs for the home page, /about and the docs, never for a script", async () => {
  const config = JSON.parse(readFileSync(join(import.meta.dir, "../wrangler.jsonc"), "utf8"));
  expect(config.main).toBe("./worker/index.ts");
  // The runtime refuses a Worker whose file exports anything but handlers.
  expect(Object.keys(await import("./index"))).toEqual(["default"]);
  expect(config.assets.binding).toBe("ASSETS");
  expect(config.assets.run_worker_first).toEqual(["/", "/about", "/about/", "/docs", "/docs/*"]);
});

test("/about follows the page to upset.dev, without asking the assets", async () => {
  const assets = site(pages);
  for (const path of ["/about", "/about/"]) {
    const res = await worker.fetch(get(path), { ASSETS: assets });
    expect(res.status).toBe(301);
    expect(res.headers.get("Location")).toBe("https://upset.dev/about");
  }
  expect(assets.asked).toEqual([]);
});
