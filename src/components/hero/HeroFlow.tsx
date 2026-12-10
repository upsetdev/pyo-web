import {
  AppWindowIcon,
  CubeIcon,
  DatabaseIcon,
  GitBranchIcon,
  GlobeHemisphereWestIcon,
  HardDrivesIcon,
  ProhibitIcon,
  RobotIcon,
  ShieldCheckIcon,
  type Icon,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { GithubIcon } from "../GithubIcon";
import { Logo } from "../Logo";
import { BrowserBar, HeroCopy, MiniSite, useSteps } from "./shared";

// Variant 1: the path in one picture. Your code, then Pyo on your server,
// then the app live on the internet. A dot carries each push along.

/** Push, to the server, building, running, to the internet, live. */
const STEPS = [1000, 900, 1300, 900, 900, 3600] as const;

export function HeroFlow() {
  const step = useSteps(STEPS);
  const live = step >= 5;
  return (
    <section>
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:pt-24">
        <HeroCopy />

        <div className="mt-14 grid animate-fade-up [animation-delay:120ms] lg:grid-cols-[1fr_56px_1.2fr_56px_1fr]">
          <Stage n={1} title="You push code" on={step <= 1}>
            <CodeCard on={step === 0} />
          </Stage>
          <Wire on={step === 1} lit={step >= 1} />
          <Stage n={2} title="Pyo runs it on your server" on={step >= 2 && step <= 4}>
            <ServerCard step={step} />
          </Stage>
          <Wire on={step === 4} lit={step >= 4} />
          <Stage n={3} title="People can visit it" on={live}>
            <InternetCard live={live} />
          </Stage>
        </div>
      </div>
    </section>
  );
}

export function Stage({
  n,
  title,
  on,
  children,
}: {
  n: number;
  title: string;
  on: boolean;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-3 flex h-5 items-center gap-2 text-[13px] font-medium">
        <span
          className={`flex size-5 items-center justify-center rounded-full text-[11px] font-semibold transition-colors duration-500 ${on ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground"}`}
        >
          {n}
        </span>
        <span
          className={`transition-colors duration-500 ${on ? "text-foreground" : "text-muted-foreground"}`}
        >
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

/** The line between two stages: across on wide screens, down on narrow. */
export function Wire({ on, lit }: { on: boolean; lit: boolean }) {
  return (
    <div
      aria-hidden
      className="flex h-12 justify-center lg:mt-[100px] lg:h-px"
    >
      <div
        className={`relative transition-colors duration-500 max-lg:h-full max-lg:w-px lg:h-px lg:w-full ${lit ? "bg-primary/50" : "bg-border-strong"}`}
      >
        {on ? <span className="hero-pulse" /> : null}
      </div>
    </div>
  );
}

export const card = (on: boolean) =>
  `rounded-2xl border bg-muted transition-colors duration-500 ${on ? "border-primary/60" : "border-frame-border"}`;

function CodeCard({ on }: { on: boolean }) {
  return (
    <div className="space-y-2">
      <div className={`${card(on)} p-3.5`}>
        <div className="flex items-center justify-between gap-2 text-[12px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <GithubIcon size={14} /> acme/shop
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <GitBranchIcon size={12} /> main
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2.5 rounded-lg bg-foreground/[0.04] px-2.5 py-2">
          <span className="size-5 shrink-0 rounded-full bg-[var(--icon-pink)]/30" />
          <span className="min-w-0 flex-1 truncate text-[13px]">Add a checkout page</span>
          <span className="font-mono text-[11px] text-muted-foreground">a1b2c3d</span>
        </div>
        <div className="mt-2 px-1 font-mono text-[12px] text-muted-foreground">
          <span className="select-none">$ </span>
          <span className="text-foreground">git push</span>
        </div>
      </div>
      <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-border-strong px-3.5 py-2.5">
        <RobotIcon size={16} className="shrink-0 text-[var(--series-3)]" />
        <span className="min-w-0 text-[12.5px] leading-snug text-muted-foreground">
          <span className="text-foreground">Or your AI agent</span> deploys it
          for you
        </span>
      </div>
    </div>
  );
}

type Row = { icon: Icon; color: string; name: string; what: string; status: ReactNode };

function ServerCard({ step }: { step: number }) {
  const app =
    step < 2 ? (
      <Status tone="idle">Waiting</Status>
    ) : step === 2 ? (
      <Status tone="busy">Building</Status>
    ) : (
      <Status tone="ok">Running</Status>
    );
  const rows: Row[] = [
    { icon: AppWindowIcon, color: "text-primary", name: "shop", what: "Your app", status: app },
    { icon: DatabaseIcon, color: "text-[var(--icon-pink)]", name: "Postgres", what: "Database, backed up", status: <Status tone="ok">Ready</Status> },
    { icon: ShieldCheckIcon, color: "text-success", name: "Firewall", what: "Stops attacks", status: <Status tone="ok">On</Status> },
    { icon: CubeIcon, color: "text-[var(--series-3)]", name: "Sandboxes", what: "For AI agents", status: <span className="font-mono text-[11px] text-muted-foreground">&lt; 50 ms start</span> },
  ];
  const on = step >= 2 && step <= 4;
  return (
    <div className={`${card(on)} p-2`}>
      <div className="flex items-center justify-between px-2 pb-2 pt-1">
        <Logo markClassName="h-[18px] w-[18px]" />
        <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <HardDrivesIcon size={13} /> Your server
        </span>
      </div>
      <ul className="space-y-1">
        {rows.map(({ icon: RowIcon, color, name, what, status }) => (
          <li
            key={name}
            className="flex items-center gap-3 rounded-xl bg-background/60 px-2.5 py-2 dark:bg-foreground/[0.03]"
          >
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent ${color}`}>
              <RowIcon size={16} />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[13px] font-medium">{name}</span>
              <span className="block truncate text-[12px] text-muted-foreground">{what}</span>
            </span>
            <span className="flex w-[92px] shrink-0 justify-end">{status}</span>
          </li>
        ))}
      </ul>
      <p className="px-2 pb-1 pt-2.5 text-[12px] text-muted-foreground">
        A VPS, a dedicated server or a machine at home.
      </p>
    </div>
  );
}

export function Status({ tone, children }: { tone: "ok" | "busy" | "idle"; children: ReactNode }) {
  const dot =
    tone === "ok" ? "bg-success" : tone === "busy" ? "animate-pulse bg-warning" : "bg-foreground/25";
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
      <span className={`size-1.5 rounded-full ${dot}`} />
      {children}
    </span>
  );
}

function InternetCard({ live }: { live: boolean }) {
  return (
    <div className="space-y-2">
      <div className={`${card(live)} overflow-hidden`}>
        <BrowserBar url="shop.example.com" />
        <MiniSite live={live} />
      </div>
      <ul className="space-y-1 text-[12.5px]">
        <Event live={live} delay="0ms" icon={GlobeHemisphereWestIcon} color="text-primary">
          A visitor from Lisbon
        </Event>
        <Event live={live} delay="400ms" icon={ProhibitIcon} color="text-[var(--series-3)]">
          An attack, blocked by the firewall
        </Event>
      </ul>
    </div>
  );
}

function Event({
  live,
  delay,
  icon: EventIcon,
  color,
  children,
}: {
  live: boolean;
  delay: string;
  icon: Icon;
  color: string;
  children: ReactNode;
}) {
  return (
    <li
      className={`flex items-center gap-2 rounded-xl border border-frame-border px-3 py-2 transition-[opacity,translate] duration-500 ${live ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
      style={{ transitionDelay: live ? delay : "0ms" }}
    >
      <EventIcon size={14} className={`shrink-0 ${color}`} />
      <span className="truncate text-muted-foreground">{children}</span>
    </li>
  );
}
