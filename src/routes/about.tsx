import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { Link, createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PageSky } from "~/components/PageSky";
import { site } from "~/config/site";
import { seo } from "~/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    seo({
      path: "/about",
      title: "About Pyo: who makes it and how it's paid for | Pyo",
      description:
        "Pyo is an open-source, self-hosted PaaS made by upset.dev. Its code is public under the Apache 2.0 licence. Sponsors and Pyo Cloud pay for the work.",
      card: {
        badge: "About",
        title: "About Pyo",
        description: "Who makes Pyo, where its code is and how it's paid for.",
      },
    }),
  component: AboutPage,
});

const LINK = "font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground";

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={LINK}>
      {children}
      <ArrowUpRightIcon size={11} aria-hidden className="ml-0.5 inline align-baseline text-muted-foreground" />
    </a>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-frame-border bg-muted p-6 sm:p-8">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

function AboutPage() {
  return (
    <main>
      <PageSky>
        <h1 className="text-balance text-[36px] font-semibold leading-[1.1] tracking-tight text-foreground sm:text-[44px]">
          About Pyo
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">{site.description}</p>
      </PageSky>

      <section className="mx-auto max-w-5xl px-5">
        <div className="grid gap-3 md:grid-cols-2">
          <Card title="Who makes it">
            <p>
              Pyo is made by <Out href="https://upset.dev">upset.dev</Out>, which builds and maintains open-source
              tools for developers. Pyo is one of them.
            </p>
            <p>
              The others are listed on the{" "}
              <Link to="/sponsors" className={LINK}>
                sponsors page
              </Link>
              .
            </p>
          </Card>
          <Card title="Open source">
            <p>
              Pyo's code is public on <Out href={site.github}>GitHub</Out>, under the{" "}
              <Out href={site.license}>Apache 2.0 licence</Out>. You can read it, run it and change it.
            </p>
            <p>
              The docs are public too, in their <Out href={site.docsRepo}>own repository</Out>.
            </p>
          </Card>
          <Card title="How it's paid for">
            <p>Self-hosting Pyo is free, with every feature.</p>
            <p>
              Pyo Cloud runs Pyo for you at $5 per server each month, while your services stay on your servers.
              {site.cloudLive ? "" : " It isn't open yet."} See{" "}
              <Link to="/pricing" className={LINK}>
                pricing
              </Link>
              .
            </p>
            <p>
              <Link to="/sponsors" className={LINK}>
                Sponsors
              </Link>{" "}
              on GitHub pay for maintenance, docs and the servers behind our free services.
            </p>
          </Card>
          <Card title="Contact">
            <p>
              Questions, security reports and abuse reports go to{" "}
              <a href="mailto:support@pyo.dev" className={LINK}>
                support@pyo.dev
              </a>
              .
            </p>
            <p>
              News about Pyo is on X at <Out href={site.x}>{site.xHandle}</Out>.
            </p>
          </Card>
        </div>
      </section>
    </main>
  );
}
