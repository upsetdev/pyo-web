import {
  CheckIcon,
  CubeIcon,
  DatabaseIcon,
  GlobeHemisphereWestIcon,
  HardDrivesIcon,
  ShieldCheckIcon,
  StackIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import data from "~/data/templates.json";
import { DockerIcon } from "../DockerIcon";
import { GithubIcon } from "../GithubIcon";
import { Logo } from "../Logo";
import { TemplateLogo } from "../TemplateLogo";
import { BrowserBar, MiniSite, useSteps } from "../hero/shared";

// The dashboard tour, drawn as hero 1 is: flat cards, status dots and wires
// with a dot running along them. Each page is drawn on a fixed canvas the
// tour frame's shape, scaled to its width, so the wires can be placed exactly.

export type FlatPage = "deploy" | "service" | "analytics" | "clusters" | "database" | "templates";

const CW = 1100;
const CH = 692;

export function FlatDrawing({ name }: { name: FlatPage }) {
  return (
    <Canvas>
      {name === "deploy" ? <Deploy /> : null}
      {name === "service" ? <Services /> : null}
      {name === "analytics" ? <Observe /> : null}
      {name === "clusters" ? <Clusters /> : null}
      {name === "database" ? <Databases /> : null}
      {name === "templates" ? <Templates /> : null}
    </Canvas>
  );
}

function Canvas({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const seen = new ResizeObserver(([e]) => setScale(e.contentRect.width / CW));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={frame} aria-hidden className="absolute inset-0 overflow-hidden bg-canvas">
      <div
        className="absolute left-0 top-0 origin-top-left text-[13px] transition-opacity duration-300"
        style={{ width: CW, height: CH, transform: `scale(${scale ?? 1})`, opacity: scale ? 1 : 0 }}
      >
        {children}
      </div>
    </div>
  );
}

function useReduced() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return reduced;
}

/** A card in a grid, where it doesn't need a place of its own. */
function Panel({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-2xl border border-frame-border bg-muted">{children}</div>;
}

/** A card at a place on the canvas. */
function Box({ x, y, w, h, on = false, className = "", children }: { x: number; y: number; w: number; h?: number; on?: boolean; className?: string; children: ReactNode }) {
  return (
    <div
      className={`absolute rounded-2xl border bg-muted transition-colors duration-500 ${on ? "border-primary/60" : "border-frame-border"} ${className}`}
      style={{ left: x, top: y, width: w, height: h }}
    >
      {children}
    </div>
  );
}

function Head({ icon: HeadIcon, title, color = "text-muted-foreground", right }: { icon: Icon; title: string; color?: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-3.5">
      <span className="flex items-center gap-2 font-medium">
        <HeadIcon size={15} className={color} />
        {title}
      </span>
      {right}
    </div>
  );
}

function Status({ tone, children }: { tone: "ok" | "busy" | "idle"; children: ReactNode }) {
  const dot = tone === "ok" ? "bg-success" : tone === "busy" ? "animate-pulse bg-warning" : "bg-foreground/25";
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
      <span className={`size-1.5 rounded-full ${dot}`} />
      {children}
    </span>
  );
}

/** The wires, drawn once. `lit` ones are in the brand colour. */
function Wires({ paths }: { paths: { d: string; lit?: boolean }[] }) {
  return (
    <svg className="pointer-events-none absolute inset-0" width={CW} height={CH}>
      {paths.map((p) => (
        <path
          key={p.d}
          d={p.d}
          fill="none"
          strokeWidth={1.5}
          className="transition-[stroke] duration-500"
          style={{ stroke: p.lit ? "hsl(var(--primary) / 0.55)" : "hsl(var(--border-strong))" }}
        />
      ))}
    </svg>
  );
}

/**
 * A dot running along a wire. Each one is its own svg, so its clock starts
 * when it shows. `loop`: it keeps running, as traffic; otherwise once.
 */
function Dot({ d, dur = 0.8, loop = false, delay = 0 }: { d: string; dur?: number; loop?: boolean; delay?: number }) {
  if (useReduced()) return null;
  return (
    <svg className="pointer-events-none absolute inset-0" width={CW} height={CH}>
      <circle r={4} style={{ fill: "hsl(var(--primary))" }} opacity={0}>
        <set attributeName="opacity" to="1" begin={`${delay}s`} />
        <animateMotion
          dur={`${dur}s`}
          begin={`${delay}s`}
          path={d}
          repeatCount={loop ? "indefinite" : "1"}
          fill="freeze"
          calcMode="spline"
          keyTimes="0;1"
          keySplines="0.65 0 0.35 1"
        />
      </circle>
    </svg>
  );
}

// 1. Deploy: a source, its build, the live site.

const D1 = "M330 346 H405";
const D2 = "M695 346 H770";

function Deploy() {
  const step = useSteps(STEPS_DEPLOY);
  const built = step >= 5;
  return (
    <>
      <Wires paths={[{ d: D1, lit: step >= 1 }, { d: D2, lit: step >= 5 }]} />
      {step === 1 ? <Dot key="d1" d={D1} /> : null}
      {step === 5 ? <Dot key="d2" d={D2} /> : null}

      <Box x={40} y={216} w={290} h={260} on={step <= 1}>
        <Head icon={StackIcon} title="Source" />
        <ul className="mt-3 space-y-1.5 px-3">
          <SourceRow on icon={<GithubIcon size={15} />} name="acme/shop" kind="Repository" />
          <SourceRow icon={<DockerIcon size={15} />} name="ghcr.io/acme/api" kind="Image" />
          <SourceRow icon={<TemplateLogo template={pick("wordpress")} size="sm" />} name="WordPress" kind="Template" />
        </ul>
      </Box>

      <Box x={405} y={216} w={290} h={260} on={step >= 2 && step <= 5}>
        <Head icon={CubeIcon} title="Build" color="text-[var(--series-3)]" right={<Status tone={built ? "ok" : step >= 2 ? "busy" : "idle"}>{built ? "Done" : step >= 2 ? "Building" : "Waiting"}</Status>} />
        <ul className="mt-4 space-y-3 px-4">
          {["Dockerfile found", "Image built", "Health check passed"].map((line, i) => (
            <li key={line} className={`flex items-center gap-2.5 transition-opacity duration-300 ${step >= 2 + i ? "opacity-100" : "opacity-35"}`}>
              <span className={`flex size-5 items-center justify-center rounded-full ${step >= 2 + i ? "bg-success text-background" : "border border-border-strong"}`}>
                {step >= 2 + i ? <CheckIcon size={10} weight="bold" /> : null}
              </span>
              {line}
            </li>
          ))}
        </ul>
        <div className="mx-4 mt-6 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
          <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${Math.min(3, Math.max(0, step - 1)) * 33.4}%` }} />
        </div>
      </Box>

      <Box x={770} y={216} w={290} h={260} on={step >= 6} className="overflow-hidden">
        <BrowserBar url="shop.example.com" />
        <MiniSite live={step >= 6} />
        <div className="flex items-center justify-between px-3 pb-3">
          <Status tone={step >= 6 ? "ok" : "idle"}>{step >= 6 ? "Live" : "Not live yet"}</Status>
          <span className={`rounded-full border px-2 py-0.5 text-[11px] transition-colors ${step >= 6 ? "border-success/40 text-success" : "border-frame-border text-muted-foreground"}`}>HTTPS</span>
        </div>
      </Box>
    </>
  );
}
/** Source, wire, three build lines, wire, live. */
const STEPS_DEPLOY = [900, 800, 600, 600, 600, 800, 3400] as const;

function SourceRow({ icon, name, kind, on = false }: { icon: ReactNode; name: string; kind: string; on?: boolean }) {
  return (
    <li className={`flex items-center gap-3 rounded-xl px-2.5 py-2 ${on ? "bg-primary/[0.08] ring-1 ring-primary/40" : "bg-background/60 dark:bg-foreground/[0.03]"}`}>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent">{icon}</span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-medium">{name}</span>
        <span className="block text-[12px] text-muted-foreground">{kind}</span>
      </span>
    </li>
  );
}

// 2. Services: visitors, the gateway, and the services behind it.

const S1 = "M260 346 H360";
const S2 = "M660 346 C715 346 715 225 770 225";
const S3 = "M660 346 C715 346 715 467 770 467";

function Services() {
  return (
    <>
      <Wires paths={[{ d: S1, lit: true }, { d: S2, lit: true }, { d: S3, lit: true }]} />
      <Dot d={S1} dur={1.2} loop />
      <Dot d={S1} dur={1.2} loop delay={0.6} />
      <Dot d={S2} dur={1.1} loop delay={0.3} />
      <Dot d={S3} dur={1.1} loop delay={0.9} />

      <Box x={40} y={276} w={220} h={140}>
        <Head icon={GlobeHemisphereWestIcon} title="Visitors" color="text-primary" />
        <p className="mt-3 px-4 text-[24px] font-semibold tabular-nums">1,240</p>
        <p className="px-4 text-[12px] text-muted-foreground">requests a minute</p>
      </Box>

      <Box x={360} y={226} w={300} h={240}>
        <Head icon={ShieldCheckIcon} title="Gateway" color="text-success" right={<Status tone="ok">HTTPS</Status>} />
        <ul className="mt-4 space-y-2 px-4 font-mono text-[12px]">
          {[
            ["shop.example.com", "web"],
            ["shop.example.com/api", "api"],
          ].map(([from, to]) => (
            <li key={from} className="flex items-center justify-between gap-2 rounded-lg bg-background/60 px-3 py-2 dark:bg-foreground/[0.03]">
              <span className="truncate">{from}</span>
              <span className="text-muted-foreground">→ {to}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 px-4 text-[12px] text-muted-foreground">Routes, certificates and access rules.</p>
      </Box>

      <ServiceBox x={770} y={150} name="web" replicas={2} line="p95 84 ms" />
      <ServiceBox x={770} y={392} name="api" replicas={3} line="0.1% errors" />
    </>
  );
}

function ServiceBox({ x, y, name, replicas, line }: { x: number; y: number; name: string; replicas: number; line: string }) {
  return (
    <Box x={x} y={y} w={290} h={150}>
      <Head icon={CubeIcon} title={name} color="text-[var(--series-3)]" right={<Status tone="ok">Healthy</Status>} />
      <div className="mt-4 flex gap-1.5 px-4">
        {Array.from({ length: replicas }, (_, i) => (
          <span key={i} className="size-6 rounded-md bg-primary/70" />
        ))}
      </div>
      <p className="mt-3 flex justify-between px-4 text-[12px] text-muted-foreground">
        <span>{replicas} replicas</span>
        <span>{line}</span>
      </p>
    </Box>
  );
}

// 3. Observability: traffic, errors, live logs and resource use.

const REQS = [32, 28, 26, 24, 30, 38, 46, 52, 58, 61, 66, 70, 64, 68, 74, 80, 77, 72, 66, 60, 54, 48, 42, 38];
const LOGS = [
  ["200", "GET /", "12 ms"],
  ["200", "GET /products", "34 ms"],
  ["201", "POST /cart", "41 ms"],
  ["200", "GET /products/42", "18 ms"],
  ["404", "GET /old-page", "3 ms"],
  ["200", "POST /checkout", "96 ms"],
  ["200", "GET /", "11 ms"],
  ["500", "GET /api/stock", "212 ms"],
  ["200", "GET /cart", "15 ms"],
];

function Observe() {
  const step = useSteps(STEPS_LOGS);
  const shown = LOGS.slice(0, step + 1).slice(-6);
  return (
    <div className="absolute inset-0 grid grid-cols-[1.45fr_1fr] grid-rows-[1fr_1fr] gap-4 p-10">
      <Panel>
        <Head icon={GlobeHemisphereWestIcon} title="Requests" color="text-primary" right={<span className="text-[12px] text-muted-foreground">Last 24 hours</span>} />
        <p className="mt-2 px-4 text-[24px] font-semibold tabular-nums">48,210</p>
        <div className="mt-3 flex h-[120px] items-end gap-1.5 px-4">
          {REQS.map((v, i) => (
            <span key={i} className="flex-1 origin-bottom animate-[bar-grow_0.6s_cubic-bezier(0.22,1,0.36,1)_both] rounded-[3px] bg-primary/60" style={{ height: `${v}%`, animationDelay: `${i * 25}ms` }} />
          ))}
        </div>
      </Panel>
      <Panel>
        <Head icon={ShieldCheckIcon} title="Errors" color="text-[var(--series-3)]" right={<span className="text-[12px] text-muted-foreground">Last 24 hours</span>} />
        <p className="mt-2 px-4 text-[24px] font-semibold tabular-nums">0.2%</p>
        <p className="px-4 text-[12px] text-muted-foreground">96 of 48,210 requests</p>
        <div className="mt-4 flex h-[60px] items-end gap-1 px-4">
          {REQS.map((v, i) => (
            <span key={i} className={`flex-1 rounded-[2px] ${i === 17 ? "bg-[var(--series-3)]" : "bg-foreground/15"}`} style={{ height: `${i === 17 ? 90 : Math.round(v / 4)}%` }} />
          ))}
        </div>
      </Panel>
      <Panel>
        <Head icon={StackIcon} title="Live logs" right={<Status tone="ok">Following</Status>} />
        <ol className="mt-3 space-y-1.5 px-4 font-mono text-[12px]">
          {shown.map(([code, line, ms], i) => (
            <li key={`${line}-${i}-${step}`} className="flex animate-fade-up gap-3">
              <span className={code.startsWith("5") ? "text-[var(--series-3)]" : code.startsWith("4") ? "text-warning" : "text-success"}>{code}</span>
              <span className="flex-1 truncate">{line}</span>
              <span className="text-muted-foreground">{ms}</span>
            </li>
          ))}
        </ol>
      </Panel>
      <Panel>
        <Head icon={HardDrivesIcon} title="Resources" right={<span className="text-[12px] text-muted-foreground">server-1</span>} />
        <div className="mt-5 space-y-5 px-4">
          <Meter label="CPU" value="42%" part={42} />
          <Meter label="Memory" value="3.1 of 8 GB" part={39} />
          <Meter label="Disk" value="61 of 160 GB" part={38} />
        </div>
      </Panel>
    </div>
  );
}
const STEPS_LOGS = [700, 700, 700, 700, 700, 700, 700, 700, 2600] as const;

function Meter({ label, value, part }: { label: string; value: string; part: number }) {
  return (
    <div>
      <p className="flex justify-between text-[12px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="tabular-nums">{value}</span>
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
        <div className="h-full origin-left animate-[bar-fill_0.8s_cubic-bezier(0.22,1,0.36,1)_both] rounded-full bg-primary" style={{ width: `${part}%` }} />
      </div>
    </div>
  );
}

// 4. Clusters: servers join one by one, over a private network.

const SERVERS: { name: string; kind: string; services: string[] }[] = [
  { name: "server-1", kind: "VPS · 4 CPU · 8 GB", services: ["web", "postgres"] },
  { name: "server-2", kind: "Dedicated · 16 CPU · 64 GB", services: ["api", "replica"] },
  { name: "server-3", kind: "At home · 8 CPU · 32 GB", services: ["worker", "ollama"] },
];
const C_PATHS = ["M550 128 C550 214 190 214 190 300", "M550 128 V300", "M550 128 C550 214 910 214 910 300"];

function Clusters() {
  const step = useSteps(STEPS_CLUSTERS);
  // Server n shows from step 2n-1 as joining, ready from 2n.
  const state = (i: number) => (i === 0 ? "ready" : step >= 2 * i ? "ready" : step >= 2 * i - 1 ? "joining" : "none");
  return (
    <>
      <Wires paths={C_PATHS.map((d, i) => ({ d, lit: state(i) === "ready" }))} />
      {C_PATHS.map((d, i) => (state(i) === "ready" ? <Dot key={d} d={d} dur={1.4} loop delay={i * 0.4} /> : null))}

      <Box x={450} y={64} w={200} h={64} className="flex items-center justify-center gap-2.5">
        <Logo markClassName="h-[18px] w-[18px]" />
        <span className="text-[12px] text-muted-foreground">cluster</span>
      </Box>
      <span className="absolute left-[565px] top-[196px] rounded-full bg-canvas px-2 text-[11.5px] text-muted-foreground">Private network</span>

      {SERVERS.map((server, i) => {
        const s = state(i);
        const x = [40, 400, 760][i];
        return s === "none" ? (
          <div key={server.name} className="absolute flex items-center justify-center rounded-2xl border border-dashed border-border-strong text-muted-foreground" style={{ left: x, top: 300, width: 300, height: 230 }}>
            + Add a server
          </div>
        ) : (
          <Box key={server.name} x={x} y={300} w={300} h={230} on={s === "joining"} className="animate-fade-up">
            <Head icon={HardDrivesIcon} title={server.name} right={<Status tone={s === "ready" ? "ok" : "busy"}>{s === "ready" ? "Ready" : "Joining"}</Status>} />
            <p className="mt-1 px-4 text-[12px] text-muted-foreground">{server.kind}</p>
            <div className={`mt-4 flex flex-wrap gap-1.5 px-4 transition-opacity duration-500 ${s === "ready" ? "opacity-100" : "opacity-0"}`}>
              {server.services.map((svc) => (
                <span key={svc} className="rounded-md bg-accent px-2 py-1 font-mono text-[11.5px]">{svc}</span>
              ))}
            </div>
            <div className="mt-5 space-y-3 px-4">
              <Meter label="CPU" value={s === "ready" ? `${[38, 22, 51][i]}%` : "—"} part={s === "ready" ? [38, 22, 51][i] : 0} />
            </div>
          </Box>
        );
      })}
    </>
  );
}
/** One server, then server-2 joining and ready, then server-3. */
const STEPS_CLUSTERS = [1400, 1100, 1400, 1100, 3600] as const;

// 5. Databases: the primary, a replica that follows it, and the backups.

const B1 = "M380 346 C550 346 550 180 720 180";
const B2 = "M380 346 C550 346 550 487 720 487";

function Databases() {
  const step = useSteps(STEPS_DB);
  return (
    <>
      <Wires paths={[{ d: B1, lit: true }, { d: B2, lit: step >= 1 }]} />
      <Dot d={B1} dur={1.3} loop />
      <Dot d={B1} dur={1.3} loop delay={0.65} />
      {step === 1 ? <Dot key="backup" d={B2} dur={1} /> : null}
      <span className="absolute left-[508px] top-[236px] rounded-full bg-canvas px-2 text-[11.5px] text-muted-foreground">Streaming</span>
      <span className="absolute left-[504px] top-[430px] rounded-full bg-canvas px-2 text-[11.5px] text-muted-foreground">Every night</span>

      <Box x={60} y={226} w={320} h={240}>
        <Head icon={DatabaseIcon} title="shop-db" color="text-[var(--icon-pink)]" right={<Status tone="ok">Ready</Status>} />
        <p className="mt-1 px-4 text-[12px] text-muted-foreground">Postgres · primary on server-1</p>
        <dl className="mt-5 grid grid-cols-2 gap-3 px-4">
          <Fact label="Connections" value="18" />
          <Fact label="Size" value="2.4 GB" />
          <Fact label="Replicas" value="1" />
          <Fact label="Backups" value="Daily" />
        </dl>
      </Box>

      <Box x={720} y={90} w={320} h={180}>
        <Head icon={DatabaseIcon} title="Replica" color="text-[var(--icon-pink)]" right={<Status tone="ok">Streaming</Status>} />
        <p className="mt-1 px-4 text-[12px] text-muted-foreground">On server-2 · 0.2 s behind</p>
        <p className="mt-5 px-4 leading-relaxed text-muted-foreground">Takes over if the primary's server is lost.</p>
      </Box>

      <Box x={720} y={372} w={320} h={240}>
        <Head icon={CheckIcon} title="Backups" color="text-success" />
        <ul className="mt-3 space-y-1.5 px-4">
          {[
            ...(step >= 2 ? [["Just now", "2.4 GB"]] : []),
            ["Last night, 03:00", "2.4 GB"],
            ["2 nights ago, 03:00", "2.3 GB"],
            ["3 nights ago, 03:00", "2.3 GB"],
          ]
            .slice(0, 3)
            .map(([when, size], i) => (
              <li key={when} className={`flex items-center justify-between rounded-lg bg-background/60 px-3 py-2 dark:bg-foreground/[0.03] ${step >= 2 && i === 0 ? "animate-fade-up" : ""}`}>
                <span className="flex items-center gap-2">
                  <CheckIcon size={12} weight="bold" className="text-success" />
                  {when}
                </span>
                <span className="text-[12px] text-muted-foreground">{size}</span>
              </li>
            ))}
        </ul>
        <p className="mt-3 px-4 text-[12px] text-muted-foreground">Restore to any point in time.</p>
      </Box>
    </>
  );
}
/** Streaming, a backup on its way, the backup listed. */
const STEPS_DB = [1600, 1000, 3600] as const;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[12px] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}

// 6. Templates: pick one, and it runs.

const { templates } = data;
const pick = (id: string) => templates.find((t) => t.id === id)!;
const GRID = ["n8n", "ghost", "uptime-kuma", "wordpress", "grafana", "ollama", "prometheus", "plausible", "nextcloud", "umami", "mongodb", "mariadb"]
  .map((id) => templates.find((t) => t.id === id))
  .filter((t): t is (typeof templates)[number] => Boolean(t));
const PICKS = ["n8n", "ghost", "uptime-kuma"];

function Templates() {
  const step = useSteps(STEPS_TEMPLATES);
  const which = PICKS[Math.floor(step / 3) % PICKS.length];
  const phase = step % 3; // picked, deploying, running
  const t = pick(which);
  return (
    <>
      <div className="absolute left-10 top-[86px] grid w-[600px] grid-cols-4 gap-3">
        {GRID.map((tpl) => {
          const on = tpl.id === which;
          return (
            <div key={tpl.id} className={`flex flex-col gap-3 rounded-2xl border p-3.5 transition-colors duration-300 ${on ? "border-primary/60 bg-primary/[0.06]" : "border-frame-border bg-muted"}`}>
              <TemplateLogo template={tpl} />
              <span className="truncate font-medium">{tpl.name}</span>
            </div>
          );
        })}
      </div>
      <Wires paths={[{ d: "M640 346 H700", lit: phase >= 1 }]} />
      <Box x={700} y={196} w={360} h={300} on={phase === 1}>
        <div className="flex items-center gap-3 px-4 pt-4">
          <TemplateLogo template={t} />
          <span>
            <span className="block text-[15px] font-semibold">{t.name}</span>
            <Status tone={phase === 2 ? "ok" : phase === 1 ? "busy" : "idle"}>{phase === 2 ? "Running" : phase === 1 ? "Deploying" : "Picked"}</Status>
          </span>
        </div>
        <ul className="mt-5 space-y-2.5 px-4">
          {["Storage", "Health checks", "Generated passwords"].map((line, i) => (
            <li key={line} className={`flex items-center gap-2.5 transition-opacity duration-300 ${phase >= 1 ? "opacity-100" : "opacity-35"}`} style={{ transitionDelay: `${i * 120}ms` }}>
              <CheckIcon size={13} weight="bold" className={phase >= 1 ? "text-success" : "text-muted-foreground"} />
              {line}
            </li>
          ))}
        </ul>
        <div className={`mx-4 mt-6 rounded-lg border px-3 py-2 font-mono text-[12px] transition-colors ${phase === 2 ? "border-success/40 text-foreground" : "border-frame-border text-muted-foreground"}`}>
          https://{which}.example.com
        </div>
      </Box>
    </>
  );
}
/** Each pick: picked, deploying, running. */
const STEPS_TEMPLATES = [900, 1300, 2200, 900, 1300, 2200, 900, 1300, 2200] as const;
