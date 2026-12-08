import { ThemeSwitch } from "./ThemeToggle";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  ArrowsClockwiseIcon,
  HeartbeatIcon,
  ShieldCheckIcon,
  StackIcon,
  type Icon,
} from "@phosphor-icons/react";
import { site } from "~/config/site";
import { COMPETITORS } from "~/data/versus";
import { IconTile, iconColor } from "./Features";
import { CopyCommand } from "./CopyCommand";
import { GithubIcon } from "./GithubIcon";
import { XLogoIcon } from "./XLogoIcon";
import { Logo } from "./Logo";
import { AgentPill } from "./AgentPill";
import { InstallDrawing } from "./PageDiagrams";
import { FooterMark } from "./FooterMark";

const PRODUCTION: [Icon, string, string][] = [
  [
    ArrowsClockwiseIcon,
    "Deploys without downtime",
    "Set 2 replicas to avoid downtime during deploys.",
  ],
  [
    HeartbeatIcon,
    "Self-healing",
    "Crashed containers restart on their own, and stateless services move to a healthy server if one goes down.",
  ],
  [
    StackIcon,
    "Room to scale",
    "Run as many replicas as your servers fit, or let Pyo add and remove them as CPU and memory use change.",
  ],
  [
    ShieldCheckIcon,
    "Isolation by default",
    "Projects are kept apart, secrets are encrypted, and a firewall decides who gets in.",
  ],
];

export function Production() {
  return (
    <section id="production" className="scroll-mt-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-24 sm:pt-32 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <h2 className="text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
            Built for production
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            The safeguards production needs, on servers you own.
          </p>
        </div>
        <ul className="list-rows overflow-hidden rounded-xl border border-frame-border bg-muted">
          {PRODUCTION.map(([ItemIcon, title, body], i) => (
            <li key={title} className="flex gap-4 p-5">
              <IconTile icon={ItemIcon} color={iconColor(i)} />
              <div>
                <h3 className="text-[15px] font-semibold">{title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The call to install, in a panel of the site's blue. */
export function Install() {
  return (
    <section id="install" className="scroll-mt-14 px-5 pt-28 sm:pt-40">
      {/* Corners in step with the page's round bottom, just under it (routes/__root.tsx). */}
      <div className="on-blue relative isolate mx-auto max-w-6xl overflow-hidden rounded-[24px] px-6 py-16 text-center sm:rounded-[40px] sm:py-20">
        <div aria-hidden className="sky-panel absolute inset-0 -z-10" />
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <InstallDrawing />
          <h2 className="max-w-md text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
            Get Pyo running on your server
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Run Pyo on any machine, from your laptop or VPS to a dedicated
            server or homelab.
          </p>
          <div className="mt-8 w-full max-w-md">
            <CopyCommand command={site.setupCommand} />
          </div>
          {/* Or let a coding agent do it. */}
          <div className="mt-5">
            <AgentPill />
          </div>
        </div>
      </div>
    </section>
  );
}

const FOOTER_LINK =
  "text-[13px] text-foreground/80 transition-colors hover:text-foreground";

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h3 className="text-[13px] font-medium text-muted-foreground/70">
        {title}
      </h3>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}

export function Footer() {
  return (
    // On the page's own colour, as the hero is: a line above it, plain type,
    // and the name at the end drawn the way the hero's picture is.
    <footer className="relative overflow-hidden border-t border-border text-muted-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-12 px-5 pb-14 pt-14 sm:grid-cols-4 sm:pt-16 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
        <div className="col-span-2 sm:col-span-4 lg:col-span-1">
          <Link to="/" aria-label={`${site.name} home`} className="inline-flex">
            <Logo />
          </Link>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed">
            {site.description}
          </p>
          <div className="-ml-2 mt-4 flex items-center gap-1">
            <a
              href={site.github}
              aria-label="Pyo on GitHub"
              className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              <GithubIcon size={15} />
            </a>
            <a
              href={site.x}
              aria-label="Pyo on X"
              className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              <XLogoIcon size={14} />
            </a>
          </div>
        </div>
        <FooterColumn title="Product">
          <li>
            <Link to="/" hash="features" className={FOOTER_LINK}>
              Features
            </Link>
          </li>
          <li>
            <Link to="/templates" className={FOOTER_LINK}>
              Templates
            </Link>
          </li>
          <li>
            <Link to="/db" className={FOOTER_LINK}>
              Databases
            </Link>
          </li>
          <li>
            <Link to="/sandbox" className={FOOTER_LINK}>
              Sandbox
            </Link>
          </li>
          <li>
            <a href={site.demoUrl} className={FOOTER_LINK}>
              Live demo
            </a>
          </li>
          <li>
            <Link to="/architecture" className={FOOTER_LINK}>
              Architecture
            </Link>
          </li>
          <li>
            <Link to="/" hash="install" className={FOOTER_LINK}>
              Install
            </Link>
          </li>
          <li>
            <Link to="/pricing" className={FOOTER_LINK}>
              Pricing
            </Link>
          </li>
        </FooterColumn>
        <FooterColumn title="Resources">
          <li>
            <a href="/docs" className={FOOTER_LINK}>
              Docs
            </a>
          </li>
          <li>
            <Link to="/sponsors" className={FOOTER_LINK}>
              Sponsors
            </Link>
          </li>
          <li>
            <Link to="/deploy" className={FOOTER_LINK}>
              Deploy button
            </Link>
          </li>
        </FooterColumn>
        <FooterColumn title="Compare">
          {COMPETITORS.map((c) => (
            <li key={c.slug}>
              <Link
                to="/vs/$competitor"
                params={{ competitor: c.slug }}
                className={FOOTER_LINK}
              >
                Pyo vs {c.name}
              </Link>
            </li>
          ))}
        </FooterColumn>
        <FooterColumn title="Company">
          {(
            [
              ["About", "/about"],
              ["Terms", "/terms"],
              ["Privacy", "/privacy"],
              ["DPA", "/dpa"],
            ] as const
          ).map(([label, to]) => (
            <li key={to}>
              <Link to={to} className={FOOTER_LINK}>
                {label}
              </Link>
            </li>
          ))}
        </FooterColumn>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-6 text-[12px]">
        <p>
          © {new Date().getFullYear()} {site.name}.
        </p>
        <ThemeSwitch />
      </div>
      {/* The name, at the page's very end. */}
      <div className="mx-auto max-w-6xl px-5 pt-6">
        <FooterMark name={site.name.toLowerCase()} />
      </div>
    </footer>
  );
}
