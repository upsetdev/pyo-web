import { createFileRoute } from "@tanstack/react-router";
import { ArchitectureDiagram } from "~/components/ArchitectureDiagram";
import { ButtonLink, RouteButton } from "~/components/Button";
import { PageSky } from "~/components/PageSky";
import { Install } from "~/components/Sections";
import { site } from "~/config/site";
import { seo } from "~/lib/seo";

export const Route = createFileRoute("/architecture")({
  head: () =>
    seo({
      path: "/architecture",
      title: "How Pyo works: your services, on your own infrastructure | Pyo",
      description:
        "How Pyo fits together: visitors, Pyo Gateway, your servers, Pyo and you, and what each part does.",
      card: {
        title: "How Pyo works",
        description: "Pyo runs your services on servers you own, and handles the rest.",
      },
    }),
  component: ArchitecturePage,
});

const HIGHLIGHTS = [
  "Autoscaling",
  "Zero-downtime deploys",
  "Database failover",
  "Point-in-time recovery",
  "Web firewall",
  "Volume backups",
];

function ArchitecturePage() {
  return (
    <main>
      <PageSky className="max-w-[820px]" center>
        <h1 className="text-balance text-[36px] font-semibold leading-[1.1] tracking-tight text-foreground sm:text-[44px] lg:text-[52px]">
          How Pyo works
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed lg:text-[18px] text-muted-foreground">
          Pyo runs your services on servers you own, and handles the rest.
        </p>
        <ul className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
          {HIGHLIGHTS.map((h) => (
            <li
              key={h}
              className="badge font-mono"
            >
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <RouteButton to="/architecture" hash="install">
            Deploy now
          </RouteButton>
          <ButtonLink href={site.demoUrl} variant="secondary">
            Live demo
          </ButtonLink>
        </div>
      </PageSky>

      <section className="mx-auto max-w-6xl px-5">
        <ArchitectureDiagram />
      </section>

      <Install />
    </main>
  );
}
