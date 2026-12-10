import {
  CubeIcon,
  DatabaseIcon,
  HardDrivesIcon,
  HeartbeatIcon,
  LockSimpleIcon,
  type Icon,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";
import data from "~/data/templates.json";
import { Logo } from "../Logo";
import { TemplateLogo } from "../TemplateLogo";
import { Stage, Status, Wire, card } from "../hero/HeroFlow";
import { BrowserBar, MiniSite, useSteps } from "../hero/shared";

// A template's page, as the home page's hero: you pick it, Pyo runs it on
// your server, and people (or your other services) reach it. Every row comes
// from the template itself: its image, databases, extra services, volumes and
// health check.

type Template = (typeof data.templates)[number];

/** Picked, to the server, starting, running, to the visitors, live. */
const STEPS = [1000, 800, 1300, 900, 800, 3800] as const;

const categoryLabel = (id: string) => data.categories.find((c) => c.id === id)?.label ?? id;
const lastPart = (image: string) => image.split("/").pop() ?? image;

export function TemplateFlow({ t }: { t: Template }) {
  const step = useSteps(STEPS);
  const live = step >= 5;
  const web = t.exposure === "web";
  return (
    <section aria-label={`How Pyo runs ${t.name}`} className="mx-auto max-w-6xl px-5">
      <div className="grid animate-fade-up items-start [animation-delay:120ms] lg:grid-cols-[1fr_56px_1.2fr_56px_1fr]">
        <Stage n={1} title="You pick it" on={step <= 1}>
          <PickCard t={t} on={step === 0} />
        </Stage>
        <Wire on={step === 1} lit={step >= 1} />
        <Stage n={2} title="Pyo runs it on your server" on={step >= 2 && step <= 4}>
          <RunCard t={t} step={step} />
        </Stage>
        <Wire on={step === 4} lit={step >= 4} />
        <Stage n={3} title={web ? "People can visit it" : "Your services reach it"} on={live}>
          {web ? <WebCard t={t} live={live} /> : <InternalCard t={t} live={live} />}
        </Stage>
      </div>
    </section>
  );
}

function PickCard({ t, on }: { t: Template; on: boolean }) {
  return (
    <div className={`${card(on)} p-3.5`}>
      <div className="flex items-center gap-3">
        <TemplateLogo template={t} />
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[14px] font-medium">{t.name}</span>
          <span className="block text-[12px] text-muted-foreground">{categoryLabel(t.category)} template</span>
        </span>
      </div>
      <div className="mt-3 truncate rounded-lg bg-foreground/[0.04] px-2.5 py-2 font-mono text-[11.5px] text-muted-foreground">
        {t.image}:{t.version}
      </div>
      <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">One click in the dashboard.</p>
    </div>
  );
}

type Line = { icon: Icon; color: string; name: string; what: string; status: ReactNode; mono?: boolean };

function RunCard({ t, step }: { t: Template; step: number }) {
  const app =
    step < 2 ? <Status tone="idle">Waiting</Status> : step === 2 ? <Status tone="busy">Starting</Status> : <Status tone="ok">Running</Status>;
  const lines: Line[] = [
    { icon: CubeIcon, color: "text-[var(--series-3)]", name: t.id, what: `${t.replicas} ${t.replicas === 1 ? "replica" : "replicas"}${t.stateful ? ", with its own data" : ""}`, status: app },
    ...t.databases.map((d) => ({ icon: DatabaseIcon, color: "text-[var(--icon-pink)]", name: d.engine, what: "Database, connected", status: <Status tone={step >= 3 ? "ok" : "idle"}>Ready</Status> })),
    ...t.companions.map((c) => ({ icon: CubeIcon, color: "text-primary", name: lastPart(c.image), what: "Runs beside it", status: <Status tone={step >= 3 ? "ok" : "idle"}>Running</Status> })),
    ...t.volumes.slice(0, 1).map((v) => ({ icon: HardDrivesIcon, color: "text-primary", name: `${v.sizeGi} GiB`, what: v.mountPath, mono: true, status: <Status tone={step >= 2 ? "ok" : "idle"}>Attached</Status> })),
    { icon: HeartbeatIcon, color: "text-success", name: "Health check", what: t.healthCheck, status: <Status tone={step >= 3 ? "ok" : "idle"}>{step >= 3 ? "Passing" : "Waiting"}</Status> },
  ].slice(0, 5);
  return (
    <div className={`${card(step >= 2 && step <= 4)} p-2`}>
      <div className="flex items-center justify-between px-2 pb-2 pt-1">
        <Logo markClassName="h-[18px] w-[18px]" />
        <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <HardDrivesIcon size={13} /> Your server
        </span>
      </div>
      <ul className="space-y-1">
        {lines.map(({ icon: LineIcon, color, name, what, status, mono }) => (
          <li key={`${name}-${what}`} className="flex items-center gap-3 rounded-xl bg-background/60 px-2.5 py-2 dark:bg-foreground/[0.03]">
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent ${color}`}>
              <LineIcon size={16} />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[13px] font-medium">{name}</span>
              <span className={`block truncate text-muted-foreground ${mono ? "font-mono text-[11.5px]" : "text-[12px]"}`}>{what}</span>
            </span>
            <span className="flex w-[84px] shrink-0 justify-end">{status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WebCard({ t, live }: { t: Template; live: boolean }) {
  return (
    <div className={`${card(live)} overflow-hidden`}>
      <BrowserBar url={`${t.id}.example.com`} />
      <MiniSite live={live} />
      <div className="flex items-center justify-between px-3 pb-3">
        <Status tone={live ? "ok" : "idle"}>{live ? "Live" : "Not live yet"}</Status>
        <span className={`rounded-full border px-2 py-0.5 text-[11px] transition-colors ${live ? "border-success/40 text-success" : "border-frame-border text-muted-foreground"}`}>
          HTTPS
        </span>
      </div>
    </div>
  );
}

function InternalCard({ t, live }: { t: Template; live: boolean }) {
  const port = t.ports[0];
  return (
    <div className={`${card(live)} p-3.5`}>
      <p className="flex items-center gap-2 text-[13px] font-medium">
        <LockSimpleIcon size={14} className="text-success" /> Inside the cluster only
      </p>
      <p className="mt-1 text-[12px] text-muted-foreground">Other services in the project reach it by name.</p>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-foreground/[0.04] px-2.5 py-2 font-mono text-[12px]">
        <span className="truncate">
          {t.id}
          {port ? `:${port.port}` : ""}
        </span>
        <Status tone={live ? "ok" : "idle"}>{live ? "Ready" : "Waiting"}</Status>
      </div>
      {port ? <p className="mt-2.5 px-1 text-[12px] text-muted-foreground">{port.protocol} on port {port.port}</p> : null}
    </div>
  );
}
