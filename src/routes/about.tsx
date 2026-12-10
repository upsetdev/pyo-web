import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CodeIcon,
  CoinsIcon,
  UsersThreeIcon,
  type Icon,
} from "@phosphor-icons/react";
import { Link, createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { RouteButton } from "~/components/Button";
import { IconTile, iconColor } from "~/components/Features";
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

/** Pyo in four facts, each one from this page's cards. */
const FACTS: [string, string][] = [
  ["Apache 2.0", "Open-source licence"],
  ["Free", "To self-host, with every feature"],
  ["$5", "Per server a month on Pyo Cloud"],
  ["upset.dev", "Makes and maintains it"],
];

function Card({ icon, index, title, children }: { icon: Icon; index: number; title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl border border-frame-border bg-muted p-6 sm:p-7">
      <div className="flex items-center gap-3">
        <IconTile icon={icon} color={iconColor(index)} />
        <h2 className="text-[16px] font-semibold tracking-tight">{title}</h2>
      </div>
      <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

function AboutPage() {
  return (
    <main>
      <PageSky>
        <h1 className="text-balance text-[36px] font-semibold leading-[1.1] tracking-tight text-foreground sm:text-[48px]">
          About Pyo
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[18px]">{site.description}</p>
      </PageSky>

      <section className="mx-auto max-w-5xl px-5">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {FACTS.map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-frame-border bg-muted px-5 py-4">
              <dt className="sr-only">{label}</dt>
              <dd className="text-[22px] font-semibold tracking-tight">{value}</dd>
              <dd className="mt-1 text-[13px] leading-snug text-muted-foreground">{label}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <Card icon={UsersThreeIcon} index={0} title="Who makes it">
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
          <Card icon={CodeIcon} index={1} title="Open source">
            <p>
              Pyo's code is public on <Out href={site.github}>GitHub</Out>, under the{" "}
              <Out href={site.license}>Apache 2.0 licence</Out>. You can read it, run it and change it.
            </p>
            <p>
              The docs are public too, in their <Out href={site.docsRepo}>own repository</Out>.
            </p>
          </Card>
          <Card icon={CoinsIcon} index={2} title="How it's paid for">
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
        </div>

        <div className="mt-3 flex flex-col items-start justify-between gap-5 rounded-2xl border border-frame-border bg-muted p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <h2 className="text-[16px] font-semibold tracking-tight">Talk to us</h2>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Questions, security reports, bugs and ideas: here's where each one goes.
            </p>
          </div>
          <RouteButton to="/contact">
            Contact
            <ArrowRightIcon size={14} />
          </RouteButton>
        </div>
      </section>
    </main>
  );
}
