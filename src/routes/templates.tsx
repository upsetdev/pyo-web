import { createFileRoute } from "@tanstack/react-router";
import { Install } from "~/components/Sections";
import { PageSky } from "~/components/PageSky";
import { TemplateGallery } from "~/components/TemplateGallery";
import { LookSwitch, lookOf } from "~/components/templates/LookSwitch";
import { TemplateTiles } from "~/components/templates/TemplateTiles";
import data from "~/data/templates.json";
import { seo } from "~/lib/seo";

const COUNT = data.templates.length;

export const Route = createFileRoute("/templates")({
  head: () =>
    seo({
      path: "/templates",
      title: "One-click templates for your own infrastructure | Pyo",
      description: `${COUNT} ready-to-run templates for Pyo: WordPress, Ghost, MySQL, MongoDB, Grafana, n8n, Ollama and more, on your own infrastructure.`,
    }),
  validateSearch: lookOf,
  component: TemplatesPage,
});

function TemplatesPage() {
  const { look = "after" } = Route.useSearch();
  return (
    <main>
        <LookSwitch look={look} />
        <PageSky className="max-w-6xl">
          <h1 className="max-w-2xl text-balance text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[52px]">
            One-click templates
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[18px]">
            {COUNT} ready-to-run databases, tools and apps. Pick one in the
            dashboard, and Pyo runs it on your own infrastructure.
          </p>
        </PageSky>
        <section
          aria-label="Templates"
          className="mx-auto max-w-6xl px-5 pt-4"
        >
          {look === "before" ? <TemplateGallery /> : <TemplateTiles />}
        </section>
        <Install />
    </main>
  );
}
