import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  ArrowClockwiseIcon,
  ArrowsOutSimpleIcon,
  CheckCircleIcon,
  CircleNotchIcon,
  CaretDownIcon,
  ChartBarIcon,
  CheckIcon,
  CopyIcon,
  CpuIcon,
  DatabaseIcon,
  CubeIcon,
  DotsThreeIcon,
  GitBranchIcon,
  GlobeIcon,
  HardDrivesIcon,
  HeartbeatIcon,
  InfoIcon,
  PlugsIcon,
  RobotIcon,
  MagnifyingGlassIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  ScrollIcon,
  SparkleIcon,
  SquaresFourIcon,
  StackIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import data from "~/data/templates.json";
import { GithubIcon } from "../GithubIcon";
import { Logo } from "../Logo";
import { TemplateLogo } from "../TemplateLogo";
import { BrowserBar, MiniSite } from "./shared";

// Pyo at work, played by a cursor, as a section under the stack logos. Three
// tabs each run a short script on a drawing of the dashboard: the cursor moves
// to a part, clicks it, and the screen changes. It starts the first time it
// comes into view. Picking a tab plays it from its start, and after the last
// it starts over.
//
// The drawing has a fixed size and scales to the page's width, so the cursor
// can aim at parts by their data-demo name.

const W = 1040;
const H = 600;
/** A cursor move and a click, in ms. */
const MOVE = 600;
const CLICK = 260;

type Page = "start" | "configure" | "deploying" | "scale" | "agent";

type State = {
  page: Page;
  /** Characters of the repository URL typed on the start screen. */
  typed: number;
  /** Deployment log lines shown. */
  log: number;
  live: boolean;
  visit: boolean;
  /** Where the scaling page's CPU is, as an index into CPU. */
  load: number;
  auto: boolean;
  /** Autoscaling's maximum replicas. */
  max: number;
  saved: boolean;
  /** The Scale dialog is open. */
  dialog: boolean;
  replicas: number;
  /** Replicas that passed their health check. */
  ready: number;
  /** Agent lines shown after the first. */
  agent: number;
  preview: boolean;
};

const START: State = {
  page: "start",
  typed: 0,
  log: 0,
  live: false,
  visit: false,
  load: 0,
  auto: false,
  max: 2,
  saved: false,
  dialog: false,
  replicas: 2,
  ready: 2,
  agent: 0,
  preview: false,
};

type Step =
  | { t: "wait"; ms: number }
  | { t: "set"; s: Partial<State> }
  | { t: "move"; to: string; from?: [number, number]; ms?: number }
  | { t: "click" }
  | { t: "hide" };

/** What gets typed into the start screen's field. */
const REPO_URL = "github.com/acme/shop";

/** The deployment's log, as the dashboard shows it: when, who, and what. */
const DEPLOY_LOG: { at: string; source: string; message: string }[] = [
  { at: "14:32:07.102", source: "git", message: "Fetching https://github.com/acme/shop (main)" },
  { at: "14:32:08.410", source: "git", message: "Checked out a1b2c3d" },
  { at: "14:32:10.026", source: "buildkit", message: "Loading Dockerfile from context ." },
  { at: "14:32:12.880", source: "buildkit", message: "#2 [internal] load metadata for base image" },
  { at: "14:32:19.204", source: "buildkit", message: "#5 [deps 2/4] COPY package files (cached)" },
  { at: "14:32:26.571", source: "buildkit", message: "#7 [build 3/4] RUN npm run build" },
  { at: "14:32:33.918", source: "buildkit", message: "#9 [runtime 4/4] COPY --from=build /app/dist ./dist" },
  { at: "14:32:36.440", source: "buildkit", message: "#10 exporting layers done" },
  { at: "14:32:39.005", source: "registry", message: "Pushing ghcr.io/acme/shop:a1b2c3d" },
  { at: "14:32:41.377", source: "registry", message: "Pushed digest sha256:9f2c41ab7e03" },
  { at: "14:32:43.612", source: "kube", message: "apply deployment/shop -n storefront" },
  { at: "14:32:44.208", source: "kube", message: "apply service/shop (8080/TCP)" },
  { at: "14:32:44.901", source: "kube", message: "apply ingressroute/shop (shop.example.com)" },
  { at: "14:32:46.317", source: "scheduler", message: "Assigned storefront/shop-7d9f-x2k4p to server-1" },
  { at: "14:32:47.050", source: "kubelet", message: 'Pulling image "ghcr.io/acme/shop:a1b2c3d"' },
  { at: "14:32:48.862", source: "kubelet", message: "Successfully pulled image in 1.8s" },
  { at: "14:32:49.144", source: "kubelet", message: "Created container shop" },
  { at: "14:32:49.690", source: "kubelet", message: "Started container shop" },
  { at: "14:32:50.201", source: "pyo", message: "Readiness probe: HTTP GET :8080/" },
  { at: "14:32:51.030", source: "pyo", message: "0/1 replicas ready" },
  { at: "14:32:52.446", source: "pyo", message: "1/1 replicas ready" },
];

/** Set something, then wait: one line of a log at a time. */
const each = (n: number, ms: number, s: (i: number) => Partial<State>): Step[] =>
  Array.from({ length: n }, (_, i) => [
    { t: "set", s: s(i + 1) } as Step,
    { t: "wait", ms } as Step,
  ]).flat();

type Section = {
  label: string;
  icon: Icon;
  steps: Step[];
};

const SECTIONS: Section[] = [
  {
    label: "Ship",
    icon: RocketLaunchIcon,
    steps: [
      { t: "set", s: { ...START } },
      { t: "wait", ms: 700 },
      { t: "move", to: "import", from: [900, 560] },
      { t: "click" },
      { t: "wait", ms: 250 },
      ...each(REPO_URL.length, 55, (i) => ({ typed: i })),
      { t: "wait", ms: 350 },
      { t: "move", to: "continue" },
      { t: "click" },
      { t: "set", s: { page: "configure" } },
      { t: "hide" },
      { t: "wait", ms: 650 },
      { t: "move", to: "deploy" },
      { t: "click" },
      { t: "set", s: { page: "deploying" } },
      { t: "hide" },
      { t: "wait", ms: 300 },
      ...each(10, 300, (i) => ({ log: i })),
      { t: "wait", ms: 550 },
      ...each(3, 350, (i) => ({ log: 10 + i })),
      { t: "wait", ms: 450 },
      ...each(4, 350, (i) => ({ log: 13 + i })),
      { t: "wait", ms: 450 },
      ...each(4, 350, (i) => ({ log: 17 + i })),
      { t: "set", s: { live: true } },
      { t: "wait", ms: 800 },
      { t: "move", to: "visit", from: [900, 580] },
      { t: "click" },
      { t: "set", s: { visit: true } },
      { t: "hide" },
      { t: "wait", ms: 3000 },
    ],
  },
  {
    label: "Scale",
    icon: ArrowsOutSimpleIcon,
    steps: [
      { t: "set", s: { visit: false } },
      { t: "wait", ms: 700 },
      { t: "move", to: "nav-projects", from: [700, 460] },
      { t: "click" },
      {
        t: "set",
        s: { page: "scale", load: 0, auto: false, max: 2, saved: false, dialog: false, replicas: 2, ready: 2 },
      },
      { t: "hide" },
      // Traffic comes in and the two replicas get busy.
      ...each(4, 550, (i) => ({ load: i })),
      { t: "move", to: "scale-btn", from: [760, 520] },
      { t: "click" },
      { t: "set", s: { dialog: true } },
      { t: "wait", ms: 450 },
      { t: "move", to: "auto" },
      { t: "click" },
      { t: "set", s: { auto: true } },
      { t: "wait", ms: 400 },
      { t: "move", to: "max-plus" },
      ...[3, 4, 5, 6].flatMap((max): Step[] => [{ t: "click" }, { t: "set", s: { max } }, { t: "wait", ms: 120 }]),
      { t: "wait", ms: 200 },
      { t: "move", to: "save-scale" },
      { t: "click" },
      { t: "set", s: { dialog: false, saved: true } },
      { t: "hide" },
      // New replicas start, pass their health check, and the CPU settles.
      ...[3, 4, 5].flatMap((n, i): Step[] => [
        { t: "set", s: { replicas: n } },
        { t: "wait", ms: 450 },
        { t: "set", s: { ready: n, load: 5 + i } },
        { t: "wait", ms: 350 },
      ]),
      { t: "set", s: { load: 8 } },
      { t: "wait", ms: 2800 },
    ],
  },
  {
    label: "Automate",
    icon: RobotIcon,
    steps: [
      { t: "wait", ms: 900 },
      { t: "move", to: "nav-sandboxes", from: [640, 460] },
      { t: "click" },
      { t: "set", s: { page: "agent", agent: 0, preview: false } },
      { t: "hide" },
      { t: "wait", ms: 700 },
      ...each(4, 950, (i) => ({ agent: i })),
      { t: "wait", ms: 300 },
      { t: "move", to: "preview", from: [900, 560] },
      { t: "click" },
      { t: "set", s: { preview: true } },
      { t: "hide" },
      { t: "wait", ms: 3500 },
    ],
  },
];

/** How long a section's script takes, in ms: the tab's progress runs for this long. */
const sectionLength = (steps: Step[]) =>
  steps.reduce(
    (ms, s) =>
      ms +
      (s.t === "wait"
        ? s.ms
        : s.t === "move"
          ? (s.ms ?? MOVE) + 36
          : s.t === "click"
            ? CLICK
            : s.t === "hide"
              ? 200
              : 0),
    0,
  );

/** Where section n starts: everything before it has played. */
const stateAt = (n: number) =>
  SECTIONS.slice(0, n)
    .flatMap((s) => s.steps)
    .reduce((st, s) => (s.t === "set" ? { ...st, ...s.s } : st), START);

type Cursor = { x: number; y: number; shown: boolean; down: boolean; ms: number };

export function CursorDemo() {
  const [run, setRun] = useState({ from: 0, id: 0 });
  const [section, setSection] = useState(0);
  /** Counts section starts, so the active tab's progress restarts each time. */
  const [lap, setLap] = useState(0);
  const [state, setState] = useState<State>(START);
  const [cursor, setCursor] = useState<Cursor>({ x: 900, y: 560, shown: false, down: false, ms: 0 });
  const [pressed, setPressed] = useState<string | null>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  /** It has been on screen: the script runs from then on. */
  const [seen, setSeen] = useState(false);

  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = frame.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const measured = scale !== null;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      watch.disconnect();
    }, { threshold: 0.3 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);


  useEffect(() => {
    if (!measured || !seen) return;
    if (reduced) {
      // No cursor and no motion: each tab shows how it ends.
      setSection(run.from);
      setState(stateAt(run.from + 1));
      return;
    }
    let dead = false;
    let target: string | null = null;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const point = (id: string) => {
      const root = stage.current;
      const el = root?.querySelector(`[data-demo="${id}"]`);
      if (!root || !el) return null;
      const s = root.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const k = s.width / W;
      return { x: (r.left - s.left + r.width / 2) / k, y: (r.top - s.top + r.height / 2) / k };
    };

    const play = async (step: Step) => {
      switch (step.t) {
        case "wait":
          return sleep(step.ms);
        case "set":
          setState((st) => ({ ...st, ...step.s }));
          return;
        case "move": {
          // Let the last change reach the page before aiming.
          await sleep(16);
          const from = step.from;
          if (from) setCursor((c) => ({ ...c, x: from[0], y: from[1], ms: 0 }));
          const p = point(step.to);
          if (!p) return;
          target = step.to;
          await sleep(20);
          setCursor((c) => ({ ...c, ...p, shown: true, ms: step.ms ?? MOVE }));
          return sleep(step.ms ?? MOVE);
        }
        case "click":
          setCursor((c) => ({ ...c, down: true }));
          setPressed(target);
          await sleep(CLICK / 2);
          setCursor((c) => ({ ...c, down: false }));
          setPressed(null);
          return sleep(CLICK / 2);
        case "hide":
          setCursor((c) => ({ ...c, shown: false }));
          return sleep(200);
      }
    };

    void (async () => {
      let from = run.from;
      for (;;) {
        for (let n = from; n < SECTIONS.length; n++) {
          if (dead) return;
          setSection(n);
          setLap((l) => l + 1);
          setState(stateAt(n));
          for (const step of SECTIONS[n].steps) {
            if (dead) return;
            await play(step);
          }
        }
        from = 0;
      }
    })();
    return () => {
      dead = true;
      setCursor((c) => ({ ...c, shown: false, down: false }));
      setPressed(null);
    };
  }, [measured, seen, reduced, run]);

  const pick = (n: number) => setRun((r) => ({ from: n, id: r.id + 1 }));

  return (
    // The dashboard's last fifth fades out, so the next section starts over it
    // and the gap reads as the page's usual one.
    <section ref={root} aria-label="Pyo at work" className="-mb-4 sm:-mb-14">
      <div className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <div>
          {/* The dashboard tour's tabs, sharing the full width. */}
          <div role="tablist" aria-label="What Pyo does" className="grid grid-cols-3 border-b border-divider">
            {SECTIONS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                role="tab"
                aria-selected={i === section}
                onClick={() => pick(i)}
                className={`relative -mb-px inline-flex h-11 w-full items-center justify-center gap-2 border-b-2 text-[14px] font-medium transition-colors ${
                  i === section
                    ? `${reduced ? "border-foreground" : "border-transparent"} text-foreground`
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <s.icon size={16} weight={i === section ? "fill" : "regular"} />
                {s.label}
                {i === section && seen && !reduced ? (
                  <span aria-hidden className="absolute inset-x-0 -bottom-px h-[2px] overflow-hidden bg-foreground/15">
                    <span
                      key={lap}
                      className="block h-full origin-left bg-foreground"
                      style={{ animation: `hero-progress ${sectionLength(s.steps)}ms linear both` }}
                    />
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          <div
            ref={frame}
            className="relative mt-6 w-full overflow-hidden"
            style={{ aspectRatio: `${W} / ${H}` }}
          >
            <div
              ref={stage}
              aria-hidden
              inert
              className="absolute left-0 top-0 origin-top-left select-none transition-opacity duration-300"
              style={{
                width: W,
                height: H,
                transform: `scale(${scale ?? 1})`,
                opacity: measured ? 1 : 0,
              }}
            >
              <Dashboard s={state} pressed={pressed} />
              <Arrow {...cursor} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Arrow({ x, y, shown, down, ms }: Cursor) {
  return (
    <svg
      viewBox="0 0 16 20"
      width={18}
      height={22}
      className="pointer-events-none absolute left-0 top-0 z-50"
      style={{
        transform: `translate(${x - 2}px, ${y - 2}px) scale(${down ? 0.82 : 1})`,
        transformOrigin: "2px 2px",
        transition: `transform ${down ? 90 : ms}ms cubic-bezier(0.45, 0, 0.55, 1), opacity 200ms`,
        opacity: shown ? 1 : 0,
        filter: "drop-shadow(0 1px 2px rgb(0 0 0 / 0.3))",
      }}
    >
      <path
        d="M1.5 1.5v15.2l4.1-4 2.7 6.1 2.6-1.1-2.7-6h5.8z"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NAV: { id: string; label: string; icon: Icon }[] = [
  { id: "overview", label: "Overview", icon: SquaresFourIcon },
  { id: "projects", label: "Projects", icon: StackIcon },
  { id: "deploy", label: "Deployments", icon: RocketLaunchIcon },
  { id: "databases", label: "Databases", icon: DatabaseIcon },
  { id: "firewall", label: "Firewall", icon: ShieldCheckIcon },
  { id: "sandboxes", label: "Sandboxes", icon: CubeIcon },
  { id: "analytics", label: "Analytics", icon: ChartBarIcon },
];

/** The pressed look of whatever the cursor clicks. */
const press = (pressed: string | null, id: string) =>
  `transition-transform duration-75 ease-out ${pressed === id ? "scale-[0.97]" : ""}`;

function Dashboard({ s, pressed }: { s: State; pressed: string | null }) {
  const nav = s.page === "scale" ? "projects" : s.page === "agent" ? "sandboxes" : "deploy";
  return (
    <div
      className="flex size-full flex-col rounded-t-2xl border-x border-t border-frame-border bg-muted"
      style={{
        maskImage: "linear-gradient(to bottom, #000 80%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 80%, transparent)",
      }}
    >
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span className="flex items-center gap-2 text-[13px]">
          <Logo showName={false} markClassName="h-[18px] w-[18px]" />
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">Acme</span>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">shop</span>
        </span>
        <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
          A
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <nav className="w-[184px] shrink-0 space-y-0.5 px-2 pt-1">
          {NAV.map(({ id, label, icon: NavIcon }) => (
            <div
              key={id}
              data-demo={`nav-${id}`}
              className={`flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] ${press(pressed, `nav-${id}`)} ${nav === id ? "bg-accent text-foreground" : "text-muted-foreground"}`}
            >
              <NavIcon size={15} />
              {label}
            </div>
          ))}
        </nav>
        <main className="relative min-w-0 flex-1 overflow-hidden rounded-tl-xl border-l border-t border-frame-border bg-canvas">
          {s.page === "start" ? <StartService s={s} pressed={pressed} /> : null}
          {s.page === "configure" ? <ConfigureService pressed={pressed} /> : null}
          {s.page === "deploying" ? <Deploying s={s} pressed={pressed} /> : null}
          {s.page === "scale" ? <Scale s={s} pressed={pressed} /> : null}
          {s.page === "agent" ? <Agent s={s} pressed={pressed} /> : null}
          <Popup open={s.page === "deploying" && s.visit} url="shop.example.com" />
          <Popup open={s.page === "agent" && s.preview} url="3000-k2f9.sandbox.example.com" />
        </main>
      </div>
    </div>
  );
}

/** A browser window that opens over the page, with the live site. */
function Popup({ open, url }: { open: boolean; url: string }) {
  return (
    <div
      className={`absolute bottom-24 right-8 w-[360px] overflow-hidden rounded-xl border border-card-border bg-muted shadow-pop transition-[opacity,scale,filter] duration-300 ${open ? "scale-100 opacity-100 blur-0" : "scale-90 opacity-0 blur-sm"}`}
    >
      <BrowserBar url={url} />
      <MiniSite live={open} />
    </div>
  );
}

const TILE_IDS = ["n8n", "wordpress", "ollama", "grafana", "mongodb", "ghost", "prometheus", "uptime-kuma"];
const tile = (id: string) => data.templates.find((t) => t.id === id);

/** As the wizard's start screen: one field for a repository or an image. */
function StartService({ s, pressed }: { s: State; pressed: string | null }) {
  const typed = REPO_URL.slice(0, s.typed);
  return (
    <div className="mx-auto max-w-[560px] px-2 pt-8 text-[13px]">
      <p className="text-[22px] font-semibold tracking-tight">Deploy something new</p>
      <p className="mt-1.5 text-muted-foreground">Paste a repository or an image, or pick a template.</p>
      <div className="mt-6 flex items-stretch gap-2">
        <div
          data-demo="import"
          className={`flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl border px-3.5 transition-[border-color,box-shadow] duration-150 ${s.typed > 0 ? "border-primary/60 shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]" : "border-input bg-field shadow-field"}`}
        >
          <GithubIcon size={15} />
          <span className={`min-w-0 truncate font-mono text-[12.5px] ${s.typed ? "text-foreground" : "text-muted-foreground"}`}>
            {typed || "Repository URL or image"}
          </span>
          {s.typed > 0 && s.typed < REPO_URL.length ? <span className="h-4 w-px shrink-0 animate-pulse bg-primary" /> : null}
        </div>
        <span
          data-demo="continue"
          className={`btn-emerge inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-5 font-medium text-primary-foreground ${press(pressed, "continue")}`}
        >
          Continue →
        </span>
      </div>
      <p className={`mt-2.5 text-[12px] text-muted-foreground transition-opacity duration-300 ${s.typed ? "opacity-100" : "opacity-0"}`}>
        A repository is built with its Dockerfile, or the framework detected.
      </p>

      <p className="mt-10 text-[15px] font-semibold tracking-tight">Start from a template</p>
      <div className="mt-3 grid grid-cols-4 gap-2.5">
        {TILE_IDS.map((id) => {
          const t = tile(id);
          return t ? (
            <div key={id} className="flex flex-col gap-2.5 rounded-xl border border-frame-border bg-muted p-3">
              <TemplateLogo template={t} />
              <span className="truncate text-[12px] font-medium">{t.name}</span>
            </div>
          ) : null;
        })}
      </div>
    </div>
  );
}

/** As the wizard's configure screen: what it runs, where, and how. */
function ConfigureService({ pressed }: { pressed: string | null }) {
  const rows: [Icon, string, string, ...ReactNode[]][] = [
    [GitBranchIcon, "Build", "main @a1b2c3d", <RowBadge>Dockerfile</RowBadge>],
    [CpuIcon, "Resources", "0.25 vCPU", <RowBadge>512 MiB</RowBadge>, <RowBadge>1 replica</RowBadge>],
    [HeartbeatIcon, "Health check", "HTTP / on 8080"],
    [GlobeIcon, "Domains", "shop.example.com"],
    [PlugsIcon, "Networking", "Private", <RowBadge>8080/HTTP</RowBadge>],
  ];
  return (
    <div className="mx-auto max-w-[560px] px-2 pt-4 text-[13px]">
      <span className="inline-flex h-6 items-center gap-1.5 text-[12.5px] text-muted-foreground">
        <ArrowLeftIcon size={12} /> Back
      </span>
      <p className="mt-1.5 text-[21px] font-semibold leading-tight tracking-tight">Deploy acme/shop</p>
      <p className="mt-0.5 flex items-center gap-2 text-[12.5px] text-muted-foreground">
        main <RowBadge>Dockerfile</RowBadge>
      </p>

      <div className="mt-3 rounded-xl border border-frame-border bg-muted px-3.5 py-2.5">
        <p className="text-[12px] font-medium text-muted-foreground">Name</p>
        <p className="mt-1 flex h-8 items-center rounded-lg border border-frame-border bg-canvas px-3 font-mono text-[12.5px]">shop</p>
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">
          In project <span className="font-medium text-foreground">Storefront</span>
        </p>
      </div>

      <div className="mt-2 overflow-hidden rounded-xl border border-frame-border bg-muted">
        <RowLine icon={HardDrivesIcon} title="Where it runs" summary="Runs on server-1" />
        {rows.map(([icon, title, summary, ...badges]) => (
          <RowLine key={title} icon={icon} title={title} summary={summary} badges={badges} />
        ))}
      </div>

      <div
        data-demo="deploy"
        className={`btn-emerge mt-3 flex h-10 items-center justify-center gap-2 rounded-full text-[13.5px] font-medium text-primary-foreground ${press(pressed, "deploy")}`}
      >
        <RocketLaunchIcon size={15} weight="fill" /> Deploy shop
      </div>
    </div>
  );
}

function RowBadge({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">{children}</span>;
}

function RowLine({ icon: RowIcon, title, summary, badges = [] }: { icon: Icon; title: string; summary: string; badges?: ReactNode[] }) {
  return (
    <div className="flex h-8 items-center gap-2.5 border-b border-divider px-3.5 text-[12.5px] last:border-b-0">
      <RowIcon size={14} className="shrink-0 text-muted-foreground" />
      <span className="w-[168px] shrink-0 truncate font-medium">{title}</span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5 text-muted-foreground">
        <span className="truncate">{summary}</span>
        {badges.map((badge, i) => (
          <span key={i} className="shrink-0">
            {badge}
          </span>
        ))}
      </span>
      <CaretDownIcon size={12} className="shrink-0 text-muted-foreground" />
    </div>
  );
}

/** Where the rollout is, by the lines so far: the stages as three steps. */
function phaseAt(count: number): [string, string] {
  if (count <= 8) return ["Building…", "Step 1 of 3: Build"];
  if (count <= 10) return ["Pushing image…", "Step 1 of 3: Build"];
  if (count <= 13) return ["Applying settings…", "Step 2 of 3: Deploy"];
  if (count === 14) return ["Finding a server…", "Step 2 of 3: Deploy"];
  if (count <= 16) return ["Pulling image…", "Step 2 of 3: Deploy"];
  if (count <= 18) return ["Starting…", "Step 2 of 3: Deploy"];
  return ["Running health check…", "Step 3 of 3: Health check"];
}

const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: (i % 7) * 0.12,
  drift: ((i * 53) % 120) - 60,
  spin: 360 + ((i * 71) % 540),
  color: ["#3b82f6", "#22c55e", "#eab308", "#ec4899", "#a855f7", "#f97316"][i % 6],
  w: 5 + (i % 4),
  h: 7 + (i % 3) * 2,
}));

/** As the dashboard's deployment page: the status, then the logs. */
function Deploying({ s, pressed }: { s: State; pressed: string | null }) {
  const [title, step] = phaseAt(s.log);
  const secs = Math.min(42, s.log * 2);
  const lines = DEPLOY_LOG.slice(0, s.log).slice(-8);
  return (
    <div className="relative h-full px-7 pt-6 text-[13px]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-[var(--series-3)]">
              <CubeIcon size={18} />
            </span>
            <span>
              <span className="block text-[20px] font-semibold leading-tight tracking-tight">shop</span>
              <span className="block font-mono text-[12px] text-muted-foreground">shop.example.com ↗</span>
            </span>
          </div>
          <p className="mt-2.5 flex items-center gap-3 text-[12.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <span className={`size-1.5 rounded-full ${s.live ? "bg-success" : "animate-pulse bg-warning"}`} />
              {s.live ? "Running" : "Deploying"}
            </span>
            <span>Storefront</span>
            <span className="rounded-md bg-accent px-1.5 py-0.5 text-[11.5px]">acme</span>
            {s.live ? <span>Deployed just now</span> : null}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={`inline-flex h-8 items-center rounded-full px-3.5 text-[12.5px] font-medium ${s.live ? "btn-emerge text-primary-foreground" : "border border-input bg-card"}`}>
            <RocketLaunchIcon size={13} /> {s.live ? "Deploy" : "View rollout"}
          </span>
          <span className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-input bg-card px-3.5 text-[12.5px] font-medium ${s.live ? "" : "opacity-50"}`}>
            <ArrowClockwiseIcon size={13} /> Restart
          </span>
          <span className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-input bg-card px-3.5 text-[12.5px] font-medium ${s.live ? "" : "opacity-50"}`}>
            <ArrowsOutSimpleIcon size={13} /> Scale
          </span>
        </div>
      </div>

      <div className="mt-4 flex gap-5 border-b border-divider text-[12.5px]">
        {["Overview", "Deployments", "Logs", "Environment", "Domains", "Settings"].map((tab, i) => (
          <span key={tab} className={`-mb-px border-b-2 pb-2 ${i === 1 ? "border-foreground font-medium" : "border-transparent text-muted-foreground"}`}>
            {tab}
            {tab === "Deployments" ? <span className="ml-1 text-muted-foreground">1</span> : null}
          </span>
        ))}
      </div>

      <p className="mt-3 flex items-center gap-2 text-[12.5px] text-muted-foreground">
        <GithubIcon size={13} />
        <span className="font-medium text-foreground">github.com/acme/shop</span> main
        <span className="font-mono text-[12px]">a1b2c3d</span>
        <span className="rounded-md bg-accent px-1.5 py-0.5 text-[11.5px]">Manual by You · just now</span>
      </p>

      {s.live ? (
        <div className="relative mt-4 overflow-hidden rounded-2xl border border-success/30 bg-success/[0.08] px-5 py-4">
          <span aria-hidden className="hero-confetti pointer-events-none absolute inset-0">
            {CONFETTI.map((c, i) => (
              <span
                key={i}
                className="absolute top-0 rounded-[2px]"
                style={{
                  left: `${c.left}%`,
                  width: c.w,
                  height: c.h,
                  background: c.color,
                  animation: `hero-confetti 2.2s ${c.delay}s ease-out forwards`,
                  opacity: 0,
                  ["--drift" as string]: `${c.drift}px`,
                  ["--spin" as string]: `${c.spin}deg`,
                } as React.CSSProperties}
              />
            ))}
          </span>
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                <SparkleIcon size={19} weight="fill" />
              </span>
              <span>
                <span className="block text-[16px] font-semibold tracking-tight">shop is live</span>
                <span className="block text-[12.5px] text-muted-foreground">Your first deploy finished in 42s.</span>
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="inline-flex h-8 items-center rounded-full border border-input bg-card px-3.5 text-[12.5px] font-medium">Open service</span>
              <span
                data-demo="visit"
                className={`btn-emerge inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-[12.5px] font-medium text-primary-foreground ${press(pressed, "visit")}`}
              >
                Visit <ArrowUpRightIcon size={12} />
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-frame-border bg-muted px-3.5 py-2.5">
          <CircleNotchIcon size={15} className="animate-spin text-primary" />
          <span className="font-medium">{title}</span>
          <span className="text-muted-foreground">{step}</span>
          <span className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">{secs}s so far</span>
        </div>
      )}

      <p className="mt-4 flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground">
        <ScrollIcon size={13} weight="fill" /> Logs
      </p>
      <div className="mt-2 overflow-hidden rounded-xl border border-frame-border">
        <div className="flex items-center gap-2 border-b border-divider bg-muted px-3.5 py-2">
          <span className="ml-auto flex h-7 w-44 items-center gap-1.5 rounded-md border border-frame-border bg-canvas px-2.5 text-[12px] text-muted-foreground">
            <MagnifyingGlassIcon size={12} /> Search
          </span>
          <span className="inline-flex h-7 items-center gap-1 text-[12px] text-muted-foreground">
            <CopyIcon size={12} /> Copy
          </span>
          <ArrowsOutSimpleIcon size={13} className="text-muted-foreground" />
        </div>
        <ol
          className="flex h-[152px] flex-col justify-end gap-0.5 overflow-hidden bg-background py-2 font-mono text-[11.5px] leading-[19px]"
          style={{
            maskImage: "linear-gradient(to bottom, transparent, #000 35%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 35%)",
          }}
        >
          {lines.map((line, i) => (
            <li key={`${line.at}-${line.message}`} className="flex animate-fade-up items-baseline gap-3 px-4" style={{ animationDelay: `${i * 40}ms` }}>
              <span className="shrink-0 tabular-nums text-muted-foreground/70">{line.at}</span>
              <span className="w-16 shrink-0 uppercase text-primary">info</span>
              <span className="w-[72px] shrink-0 truncate text-muted-foreground">{line.source}</span>
              <span className="min-w-0 flex-1 truncate text-foreground">{line.message}</span>
            </li>
          ))}
        </ol>
        <div className="flex items-center justify-end gap-2 border-t border-divider bg-muted px-3.5 py-1.5 text-[11.5px] text-muted-foreground">
          Wrap
          <span className="flex h-4 w-7 items-center rounded-full bg-foreground/15 p-0.5">
            <span className="size-3 rounded-full bg-white" />
          </span>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground">
        <InfoIcon size={13} weight="fill" /> Details
        <CaretDownIcon size={11} className="ml-auto" />
      </p>
    </div>
  );
}

/** The CPU of shop's replicas, in %: busy as traffic comes in, calm once it scales. */
const CPU = [31, 48, 67, 84, 92, 76, 61, 49, 41];
const PODS = ["x2k4p", "m8q1z", "c7d3v", "r5t9n", "h2w6y"];
const TABS_SERVICE = ["Overview", "Deployments", "Logs", "Environment", "Domains", "Settings"];

/** As the dashboard's service page: its header, its tabs and the overview. */
function Scale({ s, pressed }: { s: State; pressed: string | null }) {
  const cpu = CPU[s.load];
  const hot = cpu >= 80;
  return (
    <div className="relative h-full px-7 pt-6 text-[13px]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-[var(--series-3)]">
              <CubeIcon size={18} />
            </span>
            <span>
              <span className="block text-[20px] font-semibold leading-tight tracking-tight">shop</span>
              <span className="block font-mono text-[12px] text-muted-foreground">shop.example.com ↗</span>
            </span>
          </div>
          <p className="mt-2.5 flex items-center gap-3 text-[12.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <span className="size-1.5 rounded-full bg-success" /> Running
            </span>
            <span>Storefront</span>
            <span className="rounded-md bg-accent px-1.5 py-0.5 text-[11.5px]">acme</span>
            <span>Deployed 2h ago</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="btn-emerge inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-medium text-primary-foreground">
            <RocketLaunchIcon size={13} /> Deploy
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-input bg-card px-3.5 text-[12.5px] font-medium">
            <ArrowClockwiseIcon size={13} /> Restart
          </span>
          <span
            data-demo="scale-btn"
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-input bg-card px-3.5 text-[12.5px] font-medium ${press(pressed, "scale-btn")}`}
          >
            <ArrowsOutSimpleIcon size={13} /> Scale
          </span>
          <span className="inline-flex size-8 items-center justify-center rounded-full border border-input bg-card">
            <DotsThreeIcon size={14} weight="bold" />
          </span>
        </div>
      </div>

      <div className="mt-4 flex gap-5 border-b border-divider text-[12.5px]">
        {TABS_SERVICE.map((tab, i) => (
          <span key={tab} className={`-mb-px border-b-2 pb-2 ${i === 0 ? "border-foreground font-medium" : "border-transparent text-muted-foreground"}`}>
            {tab}
            {tab === "Deployments" ? <span className="ml-1 text-muted-foreground">12</span> : null}
          </span>
        ))}
      </div>

      {/* The traffic canvas: the entry server, then the replicas. */}
      <div className="relative mt-4 h-[176px] rounded-xl border border-frame-border bg-muted">
        <svg className="absolute inset-0" width="100%" height="100%" aria-hidden>
          <path d="M228 88 C268 88 268 88 300 88" fill="none" strokeWidth={1.5} style={{ stroke: "hsl(var(--primary) / 0.55)" }} />
          <circle r={3.5} style={{ fill: "hsl(var(--primary))" }}>
            <animateMotion dur="1.1s" repeatCount="indefinite" path="M228 88 H300" />
          </circle>
        </svg>
        <div className="absolute left-5 top-[60px] w-[208px] rounded-lg border border-frame-border bg-canvas px-3 py-2.5">
          <p className="flex items-center gap-1.5 font-medium">
            <HardDrivesIcon size={13} className="text-muted-foreground" /> server-1
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">203.0.113.10</p>
        </div>
        <div className="absolute bottom-3 left-[300px] right-4 top-3 rounded-lg border border-dashed border-border-strong p-2.5">
          <p className="flex items-center gap-2 text-[12px]">
            {s.replicas} replicas
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <span className={`size-1.5 rounded-full ${s.ready === s.replicas ? "bg-success" : "bg-warning"}`} />
              {s.ready} healthy
            </span>
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PODS.slice(0, s.replicas).map((pod, i) => {
              const up = i < s.ready;
              return (
                <div key={pod} className="animate-fade-up rounded-md border border-frame-border bg-canvas px-2.5 py-1.5">
                  <p className="truncate font-mono text-[11px]">shop-7d9f-{pod}</p>
                  <p className="mt-0.5 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <span className={`size-1.5 rounded-full ${up ? "bg-success" : "animate-pulse bg-warning"}`} />
                      {up ? "Healthy" : "Starting"}
                    </span>
                    <span className={`tabular-nums ${up && hot ? "text-warning" : ""}`}>{up ? `${Math.max(5, cpu + [3, -4, 2, -2, 1][i])}%` : "—"}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-frame-border bg-muted">
          <p className="px-3.5 pt-3 text-[12px] font-medium text-muted-foreground">Production</p>
          <Row icon={CheckIcon} label="Status">
            <span className="rounded-md bg-success/15 px-1.5 py-0.5 text-[11.5px] text-success">Ready</span>
          </Row>
          <Row icon={StackIcon} label="Replicas">
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: s.replicas }, (_, i) => (
                <span key={i} className={`h-3.5 w-1.5 rounded-[2px] ${i < s.ready ? "bg-success" : "bg-warning/80"}`} />
              ))}
            </span>
            <span className="tabular-nums">
              {s.ready} <span className="text-muted-foreground">of {s.replicas} ready</span>
            </span>
            {s.saved ? <span className="animate-fade-up rounded-md bg-accent px-1.5 py-0.5 text-[11.5px] text-muted-foreground">autoscaling 2–{s.max}</span> : null}
          </Row>
        </div>
        <div className="rounded-xl border border-frame-border bg-muted px-3.5 py-3">
          <p className="text-[12px] font-medium text-muted-foreground">Resources</p>
          <div className="mt-3 space-y-3">
            <Bar label="CPU" value={`${cpu}%`} part={cpu} hot={hot} />
            <Bar label="Memory" value={`${(0.4 * s.replicas).toFixed(1)} of ${s.replicas} GB`} part={40} />
          </div>
        </div>
      </div>

      {/* As the dashboard's Scale dialog. */}
      <div
        className={`absolute inset-0 flex items-start justify-center bg-background/50 pt-16 transition-opacity duration-200 ${s.dialog ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div
          className={`w-[400px] rounded-2xl border border-card-border bg-muted p-5 shadow-pop transition-[scale] duration-200 ${s.dialog ? "scale-100" : "scale-95"}`}
        >
          <p className="text-[15px] font-semibold">Scale shop</p>
          <p className="mt-1 text-[12.5px] text-muted-foreground">Running replicas keep serving.</p>
          <div className="mt-4 flex items-start gap-3">
            <span
              data-demo="auto"
              className={`mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${s.auto ? "bg-primary" : "bg-foreground/20"} ${press(pressed, "auto")}`}
            >
              <span className={`size-4 rounded-full bg-white transition-transform duration-200 ${s.auto ? "translate-x-4" : ""}`} />
            </span>
            <span>
              <span className="block font-medium">Autoscale</span>
              <span className="mt-0.5 block text-[12px] text-muted-foreground">Add and remove replicas as CPU use changes.</span>
            </span>
          </div>
          <div className={`grid transition-[grid-template-rows,opacity] duration-300 ${s.auto ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="min-h-0 overflow-hidden">
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Stepper label="Minimum" value="2" />
                <Stepper label="Maximum" value={String(s.max)} plus="max-plus" pressed={pressed} />
                <Stepper label="CPU target" value="70%" />
              </div>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-end gap-2">
            <span className="inline-flex h-8 items-center rounded-full px-3.5 text-[12.5px] font-medium text-muted-foreground">Cancel</span>
            <span
              data-demo="save-scale"
              className={`btn-emerge inline-flex h-8 items-center rounded-full px-4 text-[12.5px] font-medium text-primary-foreground ${press(pressed, "save-scale")}`}
            >
              {s.auto ? "Save autoscaling" : "Scale to 2"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A row of a card on the service page: an icon and a label, then the value. */
function Row({ icon: RowIcon, label, children }: { icon: Icon; label: string; children: ReactNode }) {
  return (
    <div className="flex h-10 items-center gap-2.5 border-t border-divider px-3.5 first-of-type:border-t-0">
      <RowIcon size={13} className="shrink-0 text-muted-foreground" />
      <span className="w-20 shrink-0 text-muted-foreground">{label}</span>
      <span className="flex min-w-0 items-center gap-2">{children}</span>
    </div>
  );
}

function Bar({ label, value, part, hot = false }: { label: string; value: string; part: number; hot?: boolean }) {
  return (
    <div>
      <p className="flex justify-between text-[12px]">
        <span className="text-muted-foreground">{label}</span>
        <span className={`tabular-nums transition-colors ${hot ? "text-warning" : ""}`}>{value}</span>
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
        <div className={`h-full rounded-full transition-[width,background-color] duration-500 ${hot ? "bg-warning" : "bg-primary"}`} style={{ width: `${part}%` }} />
      </div>
    </div>
  );
}

function Stepper({ label, value, plus, pressed = null }: { label: string; value: string; plus?: string; pressed?: string | null }) {
  return (
    <div>
      <p className="text-[11.5px] text-muted-foreground">{label}</p>
      <div className="mt-1.5 flex h-8 items-center justify-between rounded-lg border border-frame-border bg-canvas pl-2.5 pr-1">
        <span className="font-medium tabular-nums">{value}</span>
        {plus ? (
          <span
            data-demo={plus}
            className={`flex size-6 items-center justify-center rounded-md bg-accent text-[13px] text-foreground ${press(pressed, plus)}`}
          >
            +
          </span>
        ) : null}
      </div>
    </div>
  );
}


const AGENT: { tool?: string; text: string; aside?: string }[] = [
  { text: "Run the tests on PR #42 and send me a preview." },
  { tool: "create_sandbox", text: "base", aside: "ready in under 50 ms" },
  { tool: "exec", text: "npm test", aside: "128 passed" },
  { tool: "open_port", text: "3000", aside: "preview link" },
  { text: "All 128 tests pass. The preview is up." },
];

function Agent({ s, pressed }: { s: State; pressed: string | null }) {
  const lines = AGENT.slice(0, s.agent + 1);
  return (
    <div className="grid h-full grid-cols-[330px_1fr] text-[13px]">
      <div className="border-r border-frame-border p-4">
        <p className="flex items-center gap-2 font-medium">
          <RobotIcon size={15} className="text-[var(--series-3)]" /> Your AI agent
        </p>
        <ol className="mt-4 space-y-3">
          {lines.map((l, i) =>
            l.tool ? (
              <li key={i} className="animate-fade-up rounded-lg border border-frame-border bg-muted px-3 py-2 font-mono text-[11.5px]">
                <span className="text-primary">{l.tool}</span> {l.text}
                <span className="mt-0.5 flex items-center gap-1.5 font-sans text-[12px] text-success">
                  <CheckIcon size={11} weight="bold" /> {l.aside}
                </span>
              </li>
            ) : (
              <li
                key={i}
                className={`animate-fade-up rounded-lg px-3 py-2 ${i === 0 ? "ml-6 bg-primary text-primary-foreground" : "bg-accent"}`}
              >
                {l.text}
              </li>
            ),
          )}
        </ol>
      </div>
      <div className="p-6">
        <p className="text-[19px] font-semibold tracking-tight">Sandboxes</p>
        <p className="mt-1 text-muted-foreground">Each one is its own microVM, next to your app and data.</p>
        <ul className="mt-5 divide-y divide-divider overflow-hidden rounded-xl border border-frame-border">
          <SandboxRow name="ci-7" status="Paused" tone="bg-foreground/25" />
          {s.agent >= 1 ? (
            <SandboxRow
              name="pr-42"
              status={s.agent >= 2 ? "Running · tests pass" : "Running"}
              tone="bg-success"
              fresh
            />
          ) : null}
        </ul>
        <div className={`mt-4 transition-opacity duration-300 ${s.agent >= 3 ? "opacity-100" : "opacity-0"}`}>
          <p className="text-[12px] font-medium text-muted-foreground">Preview</p>
          <span
            data-demo="preview"
            className={`mt-2 inline-flex h-9 items-center gap-2 rounded-full border border-input bg-card px-3.5 font-mono text-[12px] ${press(pressed, "preview")}`}
          >
            3000-k2f9.sandbox.example.com ↗
          </span>
        </div>
      </div>
    </div>
  );
}

function SandboxRow({ name, status, tone, fresh = false }: { name: string; status: string; tone: string; fresh?: boolean }) {
  return (
    <li className={`flex h-11 items-center gap-3 px-3.5 ${fresh ? "animate-fade-up bg-primary/[0.05]" : ""}`}>
      <CubeIcon size={15} className="text-[var(--series-3)]" />
      <span className="w-20 font-medium">{name}</span>
      <span className="flex-1 font-mono text-[12px] text-muted-foreground">base</span>
      <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <span className={`size-1.5 rounded-full ${tone}`} />
        {status}
      </span>
    </li>
  );
}
