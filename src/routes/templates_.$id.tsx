import { ArrowRightIcon, ArrowSquareOutIcon, CheckIcon } from "@phosphor-icons/react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ButtonLink, RouteButton } from "~/components/Button";
import { GithubIcon } from "~/components/GithubIcon";
import { Install } from "~/components/Sections";
import { PageSky } from "~/components/PageSky";
import {
  isOfficial,
  TemplateAuthor,
} from "~/components/TemplateAuthor";
import { TemplateLogo } from "~/components/TemplateLogo";
import { TemplateFlow } from "~/components/templates/TemplateFlow";
import { site } from "~/config/site";
import data from "~/data/templates.json";
import { seo } from "~/lib/seo";

type Template = (typeof data.templates)[number];

const cpu = (millis: number) => `${+(millis / 1000).toFixed(2)} vCPU`;
const mem = (mi: number) =>
  mi >= 1024 ? `${+(mi / 1024).toFixed(1)} GiB` : `${Math.round(mi)} MiB`;
const categoryLabel = (id: string) =>
  data.categories.find((c) => c.id === id)?.label ?? id;

/** How people reach it: a web app gets a domain, the rest stay private. */
const REACHED: Record<string, string> = {
  web: "on a domain you add",
  public: "on a public port",
  internal: "inside the cluster only",
};

const pageTitle = (t: Template) => `Self-host ${t.name} with one click | Pyo`;

function pageDescription(t: Template) {
  const pitch = `${t.description} Run it on your own infrastructure with Pyo.`;
  return pitch.length <= 160 ? pitch : t.description;
}

function breadcrumbs(t: Template) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Pyo", item: `${site.url}/` },
      { name: "Templates", item: `${site.url}/templates` },
      { name: t.name, item: `${site.url}/templates/${t.id}` },
    ].map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })),
  };
}

export const Route = createFileRoute("/templates_/$id")({
  loader: ({ params }) => {
    const template = data.templates.find((t) => t.id === params.id);
    if (!template) throw notFound();
    return template;
  },
  head: ({ loaderData: t }) =>
    t
      ? {
          ...seo({
            path: `/templates/${t.id}`,
            title: pageTitle(t),
            description: pageDescription(t),
            card: { badge: "Template", description: t.description },
          }),
          scripts: [
            {
              type: "application/ld+json",
              children: JSON.stringify(breadcrumbs(t)),
            },
          ],
        }
      : {},
  component: TemplatePage,
});

/** What Pyo sets up, as label and value; the third is true for code. Only what the template has. */
function facts(t: Template): [string, string, boolean?][] {
  const port = t.ports[0];
  return [
    ["Image", `${t.image}:${t.version}`, true],
    ...(t.versions.length > 1 ? [["Versions", t.versions.join(", ")] as [string, string]] : []),
    ["CPU and memory", `${cpu(t.resources.cpuRequest)} to ${cpu(t.resources.cpuLimit)}, ${mem(t.resources.memoryRequest)} to ${mem(t.resources.memoryLimit)}`],
    [
      t.volumes.length > 1 ? "Volumes" : "Storage",
      t.volumes.length
        ? t.volumes.map((v) => `${v.sizeGi} GiB at ${v.mountPath}${v.required ? "" : " (optional)"}`).join(", ")
        : "None",
    ],
    ...(t.databases.length
      ? [["Database", t.databases.map((d) => `${d.engine}${d.extensions.length ? ` with ${d.extensions.join(", ")}` : ""}`).join(" and ")] as [string, string]]
      : []),
    ...(t.companions.length ? [["Also runs", t.companions.map((c) => c.image).join(", "), true] as [string, string, boolean]] : []),
    ...(t.gpu ? [["GPU", `${t.gpu.count} NVIDIA GPU, ${t.gpu.use === "required" ? "required" : "used when there is one"}`] as [string, string]] : []),
    ["Health check", t.healthCheck],
    ...(port ? [["Port", `${port.port} ${port.protocol}, ${REACHED[t.exposure]}`] as [string, string]] : []),
    ...(t.fields.length ? [["You can set", t.fields.map((f) => f.label).join(", ")] as [string, string]] : []),
  ];
}

function TemplatePage() {
  const t = Route.useLoaderData();
  const related = [
    ...data.templates.filter(
      (o) => o.category === t.category && o.id !== t.id,
    ),
    ...data.templates.filter((o) => o.category !== t.category),
  ].slice(0, 3);

  return (
    <main>
      <PageSky className="max-w-6xl">
        <nav aria-label="Breadcrumb" className="text-[13px]">
          <ol className="flex items-center gap-1.5 text-muted-foreground">
            <li>
              <Link to="/templates" className="hover:text-foreground">
                Templates
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-foreground">{t.name}</li>
          </ol>
        </nav>
        <div className="mt-8 flex items-center gap-3">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
            <span className="badge">{categoryLabel(t.category)}</span>
            {/* Official ones are Pyo's own, so only others name their author. */}
            {isOfficial(t) ? null : (
              <span className="badge">
                <TemplateAuthor template={t} link />
              </span>
            )}
          </span>
        </div>
        <h1 className="mt-5 max-w-3xl text-balance text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[48px]">
          Deploy {t.name} on your own infrastructure
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[18px]">
          {t.description}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <RouteButton to="/" hash="install">
            Deploy now
          </RouteButton>
          {t.homepage ? (
            <ButtonLink href={t.homepage} variant="secondary">
              <ArrowSquareOutIcon size={15} /> {t.name} website
            </ButtonLink>
          ) : (
            <ButtonLink href={site.github} variant="secondary">
              <GithubIcon size={15} /> View Pyo on GitHub
            </ButtonLink>
          )}
        </div>
      </PageSky>
      <TemplateFlow t={t} />

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:pt-24">
        <h2 className="text-[20px] font-semibold tracking-tight">What Pyo sets up</h2>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {facts(t).map(([label, value, mono]) => (
            <div key={label} className="min-w-0 rounded-xl border border-frame-border bg-muted px-4 py-3.5">
              <dt className="text-[12px] text-muted-foreground">{label}</dt>
              <dd className={`mt-1 break-words ${mono ? "font-mono text-[12.5px]" : "text-[14px]"}`}>{value}</dd>
            </div>
          ))}
        </dl>
        {t.hints.length ? (
          <div className="mt-8">
            <h2 className="text-[20px] font-semibold tracking-tight">Good to know</h2>
            <ul className="mt-4 space-y-2 text-[14px] leading-relaxed text-muted-foreground">
              {t.hints.map((h) => (
                <li key={h} className="flex gap-2.5">
                  <CheckIcon size={14} weight="bold" className="mt-1 shrink-0 text-success" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[20px] font-semibold tracking-tight">
            Related templates
          </h2>
          <Link
            to="/templates"
            className="group/all inline-flex items-center gap-1 text-[13px] font-medium text-foreground/85 hover:text-foreground"
          >
            All templates
            <ArrowRightIcon
              size={12}
              className="transition-transform group-hover/all:translate-x-0.5"
            />
          </Link>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {related.map((o) => (
            <li key={o.id}>
              <Link
                to="/templates/$id"
                params={{ id: o.id }}
                className="flex h-full items-center gap-3 rounded-xl border border-frame-border bg-muted p-4 transition-colors hover:bg-accent"
              >
                <TemplateLogo template={o} />
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-[14px] font-semibold">
                    <span className="truncate">{o.name}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                    <span className="badge">{categoryLabel(o.category)}</span>
                    {isOfficial(o) ? null : (
                      <span className="badge">
                        <TemplateAuthor template={o} />
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Install />
    </main>
  );
}
