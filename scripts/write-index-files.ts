// Writes what search engines and AI assistants read, from the templates and
// the docs: public/sitemap.xml, public/llms.txt, public/llms-full.txt, and each
// docs page as Markdown in public/md. Part of `bun run build`.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { parse } from "yaml";
import { COMPETITORS } from "../src/data/versus";

const root = new URL("..", import.meta.url).pathname;
const SITE = "https://pyo.dev";
const DOCS = join(root, "content/docs");

const { templates } = JSON.parse(
  readFileSync(join(root, "src/data/templates.json"), "utf8"),
);

const mdx = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? mdx(join(dir, e.name))
      : e.name.endsWith(".mdx")
        ? [join(dir, e.name)]
        : [],
  );

/** Plain Markdown: the MDX components become what they mean. */
const absolute = (href: string) => (href.startsWith("/") ? `${SITE}${href}` : href);
const toMarkdown = (body: string) =>
  body
    .replace(/\{\/\*[\s\S]*?\*\/\}\n*/g, "")
    .replace(/<\/?Cards>\n?/g, "")
    .replace(/^[ \t]*<Card\b([^>]*)\/>$/gm, (_, attrs: string) => {
      const attr = (name: string) => new RegExp(`${name}="([^"]*)"`).exec(attrs)?.[1];
      const about = attr("description");
      return `- [${attr("title")}](${absolute(attr("href") ?? "")})${about ? `: ${about}` : ""}`;
    })
    .replace(/<Term\b[^>]*>([\s\S]*?)<\/Term>/g, "$1")
    .replace(/<Callout[^>]*>\s*([\s\S]*?)\s*<\/Callout>/g, (_, text: string) => `> ${text}`)
    .replace(/\]\(\/(docs|templates)/g, `](${SITE}/$1`)
    .replace(/```(\w+) title="[^"]*"/g, "```$1")
    .trim();

const docs = mdx(DOCS)
  .map((file) => {
    const match = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(file, "utf8"));
    if (!match) throw new Error(`No frontmatter in ${file}`);
    const { title } = parse(match[1]);
    let { description } = parse(match[1]);
    const slug = relative(DOCS, file)
      .replace(/\.mdx$/, "")
      .replace(/\([^)]+\)\//g, "") // Bracketed folders aren't in URLs.
      .replace(/(^|\/)index$/, "");
    let body = readFileSync(file, "utf8").slice(match[0].length);
    // API reference pages are generated from the OpenAPI spec: their Markdown
    // names the endpoint and points to the spec, which says the rest.
    const front = parse(match[1]);
    if (front._openapi) {
      const ops = /operations=\{(\[.*?\])\}/.exec(body);
      const list: { path: string; method: string }[] = ops ? JSON.parse(ops[1]) : [];
      const about = front._openapi.structuredData?.contents?.[0]?.content;
      description ??= about ?? "";
      body = [
        ...list.map((o) => `\`${o.method.toUpperCase()} /api/v1${o.path}\``),
        `The full request and response schemas are in the OpenAPI spec: ${SITE}/openapi.json`,
      ]
        .filter(Boolean)
        .join("\n\n");
    }
    return {
      title,
      description,
      slug,
      path: slug ? `/docs/${slug}` : "/docs",
      markdown: `# ${title}\n\n${description}\n\n${toMarkdown(body)}\n`,
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));

const paths = [
  "/",
  "/templates",
  "/pricing",
  "/architecture",
  "/sandbox",
  "/db",
  "/sponsors",
  "/about",
  "/contact",
  "/deploy",
  ...templates.map((t: { id: string }) => `/templates/${t.id}`),
  ...COMPETITORS.map((c) => `/vs/${c.slug}`),
  ...docs.map((d) => d.path),
];

writeFileSync(
  join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url>\n    <loc>${SITE}${p}</loc>\n  </url>`).join("\n")}
</urlset>
`,
);

// One line per page: its title and its description's first paragraph.
const line = (d: (typeof docs)[number]) => {
  const about = String(d.description ?? "").split(/\n\s*\n/)[0].replace(/\s+/g, " ").trim();
  const title = String(d.title).replace(/\s+/g, " ").trim();
  return `- [${title}](${SITE}/md/${d.slug || "index"}.md)${about ? `: ${about}` : ""}`;
};
const reference = (d: (typeof docs)[number]) => d.slug.startsWith("api/reference/");
const agents = docs.find((d) => d.slug === "ai-agents");

writeFileSync(
  join(root, "public/llms.txt"),
  `# Pyo

> The open-source, self-hosted PaaS alternative to Vercel, Netlify, Railway, Render and Fly.io.

Pyo runs on a person's own servers, or hosted as Pyo Cloud (https://cloud.pyo.dev). Every Pyo has its own address. The \`pyo\` CLI deploys a folder to it.

## Deploy an app

1. Run \`pyo whoami\`. If it prints no account, ask the person for their Pyo's address. Don't guess one.
2. Install the CLI: \`curl -fsSL ${SITE}/cli.sh | sh\`
3. Sign in: \`pyo login --url https://your-pyo\`. It prints a code and a link, and the person approves in a browser. With an API key, set \`PYO_URL\` and \`PYO_API_KEY\` instead.
4. In the app's folder, run \`pyo deploy\`. It makes a service from the folder, builds it and follows the deployment to the end.
5. Check it with \`pyo status\`, \`pyo logs\` and \`pyo logs --build\`.

Don't run ${SITE}/install.sh to deploy an app. It installs Pyo itself on a server.
${agents ? `\n- [${agents.title}](${SITE}/md/ai-agents.md): the same steps in full, what to do when a command stops, and what to ask the person first\n` : ""}
## Docs

${docs.filter((d) => !reference(d)).map(line).join("\n")}

## API reference

- [OpenAPI spec](${SITE}/openapi.json): every endpoint with its request and response schemas
${docs.filter(reference).map(line).join("\n")}

## Templates

- [All templates](${SITE}/templates)

## Full text

- [All docs as one file](${SITE}/llms-full.txt)
`,
);

// The OpenAPI spec the API reference is built from, for tools and assistants.
const spec = join(root, "content/openapi/pyo.json");
if (existsSync(spec)) copyFileSync(spec, join(root, "public/openapi.json"));

writeFileSync(
  join(root, "public/llms-full.txt"),
  docs.map((d) => d.markdown).join("\n---\n\n"),
);

const md = join(root, "public/md");
rmSync(md, { recursive: true, force: true });
for (const d of docs) {
  const file = join(md, `${d.slug || "index"}.md`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, d.markdown);
}

console.log(`${paths.length} URLs, ${docs.length} docs pages`);
