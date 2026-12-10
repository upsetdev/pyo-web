import { ArrowUpRightIcon, BookOpenIcon, EnvelopeSimpleIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ButtonLink } from "~/components/Button";
import { GithubIcon } from "~/components/GithubIcon";
import { PageSky } from "~/components/PageSky";
import { XLogoIcon } from "~/components/XLogoIcon";
import { site } from "~/config/site";
import { seo } from "~/lib/seo";

// Where each kind of message goes. Security reports follow SECURITY.md in the
// pyo repository: privately on GitHub, or by email with "Security" in the
// subject. The site names no company address yet, so neither does this page.

const EMAIL = "support@pyo.dev";

export const Route = createFileRoute("/contact")({
  head: () =>
    seo({
      path: "/contact",
      title: "Contact Pyo | Pyo",
      description: `Questions, security reports, bugs and ideas: email ${EMAIL}, report a vulnerability privately on GitHub, or open an issue.`,
      card: {
        badge: "Contact",
        title: "Contact Pyo",
        description: "Where questions, security reports, bugs and ideas go.",
      },
    }),
  component: ContactPage,
});

function Channel({
  icon,
  color,
  title,
  children,
  actions,
}: {
  icon: ReactNode;
  color: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-2xl border border-frame-border bg-muted p-6 sm:p-7">
      <div className="flex items-center gap-3">
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent ${color}`}>{icon}</span>
        <h2 className="text-[16px] font-semibold tracking-tight">{title}</h2>
      </div>
      <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">{children}</p>
      <div className="mt-6 flex flex-wrap gap-2 pt-1 sm:mt-auto sm:pt-6">{actions}</div>
    </div>
  );
}

const out = <ArrowUpRightIcon size={13} aria-hidden />;

function ContactPage() {
  return (
    <main>
      <PageSky>
        <h1 className="text-balance text-[36px] font-semibold leading-[1.1] tracking-tight text-foreground sm:text-[48px]">
          Contact
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[18px]">
          Ask a question, report a security issue, or tell us about a bug. Here's where each one goes.
        </p>
      </PageSky>

      <section className="mx-auto max-w-5xl px-5">
        <div className="grid gap-3 md:grid-cols-2">
          <Channel
            icon={<EnvelopeSimpleIcon size={16} />}
            color="text-primary"
            title="Questions and support"
            actions={
              <ButtonLink href={`mailto:${EMAIL}`} size="sm">
                <EnvelopeSimpleIcon size={14} /> {EMAIL}
              </ButtonLink>
            }
          >
            About Pyo or Pyo Cloud, billing, or an abuse report. Write to us by email.
          </Channel>
          <Channel
            icon={<ShieldCheckIcon size={16} />}
            color="text-success"
            title="Security"
            actions={
              <>
                <ButtonLink href={`${site.github}/security/advisories/new`} size="sm">
                  Report a vulnerability {out}
                </ButtonLink>
                <ButtonLink href={`mailto:${EMAIL}?subject=Security`} size="sm" variant="secondary">
                  Email instead
                </ButtonLink>
              </>
            }
          >
            Found a vulnerability? Tell us privately, not in a public issue. Say what's affected, how to reproduce it
            and which version you run.
          </Channel>
          <Channel
            icon={<GithubIcon size={16} />}
            color="text-foreground"
            title="Bugs and ideas"
            actions={
              <ButtonLink href={`${site.github}/issues`} size="sm" variant="secondary">
                <GithubIcon size={14} /> GitHub issues {out}
              </ButtonLink>
            }
          >
            Bugs and feature requests go in GitHub issues, where everyone can follow them.
          </Channel>
          <Channel
            icon={<XLogoIcon size={15} />}
            color="text-foreground"
            title="News"
            actions={
              <ButtonLink href={site.x} size="sm" variant="secondary">
                <XLogoIcon size={13} /> {site.xHandle} {out}
              </ButtonLink>
            }
          >
            Releases and news about Pyo, as they happen.
          </Channel>
        </div>

        <a
          href="/docs"
          className="group mt-3 flex items-center gap-3 rounded-2xl border border-frame-border bg-muted px-6 py-4 text-[14px] transition-colors hover:bg-accent sm:px-7"
        >
          <BookOpenIcon size={16} className="text-[var(--icon-yellow)]" />
          <span className="flex-1">
            <span className="font-medium">Most answers are in the docs.</span>{" "}
            <span className="text-muted-foreground">Installing, deploying, domains, databases and more.</span>
          </span>
          <ArrowUpRightIcon size={14} className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </section>
    </main>
  );
}
