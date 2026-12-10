import { ThemeSwitch } from "./ThemeToggle";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { site } from "~/config/site";
import { COMPETITORS } from "~/data/versus";
import { CommandPill } from "./CopyCommand";
import { AgentPill } from "./AgentPill";
import { GithubIcon } from "./GithubIcon";
import { XLogoIcon } from "./XLogoIcon";
import { Logo } from "./Logo";
import { FooterMark } from "./FooterMark";

/** The call to install: one line, a button that copies the command, the prompt for a coding agent, and the command under them. */
export function Install({ space = "pt-28 sm:pt-40" }: { space?: string }) {
  return (
    <section id="install" className={`scroll-mt-14 px-5 ${space}`}>
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <h2 className="text-balance text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[52px]">
          Get Pyo running on your server
        </h2>
        {/* Each button is as wide as its own text. */}
        <div className="mt-8 flex max-w-full flex-col items-center gap-3 sm:flex-row">
          <CommandPill command={site.setupCommand} label="Copy command" />
          <AgentPill />
        </div>
        {/* What the button copies, in full, so it's read before it's run. A
            phone has no room for it on one line, and no terminal to run it in. */}
        <code className="mt-4 hidden font-mono text-[13px] leading-relaxed text-muted-foreground sm:block">
          <span aria-hidden className="select-none opacity-60">
            ${" "}
          </span>
          {site.setupCommand}
        </code>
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
        <FooterColumn title="Pyo">
          {/* About is upset.dev's page: it makes Pyo. */}
          <li>
            <a href="https://upset.dev/about" className={FOOTER_LINK}>
              About
            </a>
          </li>
          {(
            [
              ["Contact", "/contact"],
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
