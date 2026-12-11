import {
  ArrowClockwiseIcon,
  ArrowsOutSimpleIcon,
  ChartBarIcon,
  CheckIcon,
  CubeIcon,
  DotsThreeIcon,
  DatabaseIcon,
  GitBranchIcon,
  HardDrivesIcon,
  RobotIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  SquaresFourIcon,
  StackIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { GithubIcon } from "../GithubIcon";
import { Logo } from "../Logo";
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

type Page = "new" | "deploying" | "scale" | "agent";

type State = {
  page: Page;
  repo: boolean;
  db: boolean;
  /** Build log lines shown. */
  log: number;
  dbReady: boolean;
  https: boolean;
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
  page: "new",
  repo: false,
  db: false,
  log: 0,
  dbReady: false,
  https: false,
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

const BUILD_LOG = [
  "Cloning acme/shop at a1b2c3d",
  "Found a Dockerfile",
  "RUN npm ci",
  "RUN npm run build",
  "Image built in 41 s",
  "Starting 2 replicas on server-1",
  "Health check passed",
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
      { t: "wait", ms: 800 },
      { t: "move", to: "repo-shop", from: [900, 560] },
      { t: "click" },
      { t: "set", s: { repo: true } },
      { t: "wait", ms: 350 },
      { t: "move", to: "db" },
      { t: "click" },
      { t: "set", s: { db: true } },
      { t: "wait", ms: 350 },
      { t: "move", to: "deploy" },
      { t: "click" },
      { t: "set", s: { page: "deploying" } },
      { t: "hide" },
      { t: "wait", ms: 300 },
      ...each(BUILD_LOG.length, 420, (i) => ({ log: i })),
      { t: "set", s: { dbReady: true } },
      { t: "wait", ms: 600 },
      { t: "set", s: { https: true } },
      { t: "wait", ms: 600 },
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
  // Two drafts of the Automate tab, compared with ?automate=1 or ?automate=2.
  // Read after mount, so the server's page and the browser's first one agree.
  const [draft, setDraft] = useState<Draft>(1);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("automate") === "2") setDraft(2);
  }, []);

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
              {draft === 2 ? (
                <SideBySide s={state} pressed={pressed} />
              ) : (
                <Dashboard s={state} pressed={pressed} agent="terminal" />
              )}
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

/** Which draft of the Automate tab: the agent as a terminal over the dashboard, or as a window beside it. */
type Draft = 1 | 2;

/** The frame's last fifth fades out. */
const FADE = {
  maskImage: "linear-gradient(to bottom, #000 80%, transparent)",
  WebkitMaskImage: "linear-gradient(to bottom, #000 80%, transparent)",
};

function Dashboard({
  s,
  pressed,
  agent,
  beside = false,
}: {
  s: State;
  pressed: string | null;
  /** How the agent shows on the Sandboxes page: its terminal over it, or not here at all. */
  agent: "terminal" | "none";
  /** One of two windows: the pair fades and sizes it. */
  beside?: boolean;
}) {
  const nav = s.page === "scale" ? "projects" : s.page === "agent" ? "sandboxes" : "deploy";
  return (
    <div
      className={`flex flex-col rounded-t-2xl border-x border-t border-frame-border bg-muted ${beside ? "h-full min-w-0 flex-1" : "size-full"}`}
      style={beside ? undefined : FADE}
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
          {s.page === "new" ? <NewService s={s} pressed={pressed} /> : null}
          {s.page === "deploying" ? <Deploying s={s} pressed={pressed} /> : null}
          {s.page === "scale" ? <Scale s={s} pressed={pressed} /> : null}
          {s.page === "agent" ? <Sandboxes s={s} pressed={pressed} compact={beside} /> : null}
          {s.page === "agent" && agent === "terminal" ? <AgentTerminal s={s} /> : null}
          <Popup open={s.page === "deploying" && s.visit} url="shop.example.com" />
          {/* Beside the terminal, so both stay in view. */}
          <Popup
            open={s.page === "agent" && s.preview}
            url="3000-k2f9.sandbox.example.com"
            at={agent === "terminal" ? "bottom-[132px] left-6" : undefined}
          />
        </main>
      </div>
    </div>
  );
}

/** A browser window that opens over the page, with the live site. */
function Popup({ open, url, at = "bottom-24 right-8" }: { open: boolean; url: string; at?: string }) {
  return (
    <div
      className={`absolute ${at} w-[360px] overflow-hidden rounded-xl border border-card-border bg-muted shadow-pop transition-[opacity,scale,filter] duration-300 ${open ? "scale-100 opacity-100 blur-0" : "scale-90 opacity-0 blur-sm"}`}
    >
      <BrowserBar url={url} />
      <MiniSite live={open} />
    </div>
  );
}

const REPOS = [
  { id: "shop", name: "acme/shop", when: "2 hours ago" },
  { id: "blog", name: "acme/blog", when: "3 days ago" },
  { id: "api", name: "acme/api", when: "2 weeks ago" },
];

function NewService({ s, pressed }: { s: State; pressed: string | null }) {
  return (
    <div className="mx-auto max-w-[500px] pt-9 text-[13px]">
      <p className="text-[19px] font-semibold tracking-tight">Deploy a service</p>
      <p className="mt-1 text-muted-foreground">From a repository, onto your own servers.</p>
      <p className="mt-6 text-[12px] font-medium text-muted-foreground">Repository</p>
      <div className="mt-2 divide-y divide-divider overflow-hidden rounded-xl border border-frame-border">
        {REPOS.map((r) => {
          const on = r.id === "shop" && s.repo;
          return (
            <div
              key={r.id}
              data-demo={`repo-${r.id}`}
              className={`flex h-11 items-center gap-3 px-3.5 transition-colors ${on ? "bg-primary/[0.07]" : ""}`}
            >
              <span
                className={`flex size-4 items-center justify-center rounded-full border transition-colors duration-150 ${on ? "border-primary bg-primary" : "border-border-strong"}`}
              >
                <span className={`size-1.5 rounded-full bg-white transition-transform duration-150 ${on ? "scale-100" : "scale-0"}`} />
              </span>
              <GithubIcon size={14} />
              <span className="flex-1 font-medium">{r.name}</span>
              <span className="text-[12px] text-muted-foreground">{r.when}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="Branch" icon={GitBranchIcon} value="main" />
        <Field label="Server" icon={HardDrivesIcon} value="server-1 · your VPS" />
      </div>
      <div
        data-demo="db"
        className={`mt-4 flex h-11 items-center gap-3 rounded-xl border border-frame-border px-3.5 ${press(pressed, "db")}`}
      >
        <span
          className={`flex size-4 items-center justify-center rounded-[5px] border transition-colors duration-150 ${s.db ? "border-primary bg-primary text-white" : "border-border-strong"}`}
        >
          {s.db ? <CheckIcon size={10} weight="bold" /> : null}
        </span>
        <DatabaseIcon size={15} className="text-[var(--icon-pink)]" />
        <span className="flex-1 font-medium">Add a Postgres database</span>
        <span className="text-[12px] text-muted-foreground">Backed up daily</span>
      </div>
      <div className="mt-5 flex justify-end">
        <span
          data-demo="deploy"
          className={`btn-emerge inline-flex h-9 items-center rounded-full px-5 font-medium text-primary-foreground ${press(pressed, "deploy")}`}
        >
          Deploy
        </span>
      </div>
    </div>
  );
}

function Field({ label, icon: FieldIcon, value }: { label: string; icon: Icon; value: string }) {
  return (
    <div>
      <p className="text-[12px] font-medium text-muted-foreground">{label}</p>
      <div className="mt-2 flex h-10 items-center gap-2 rounded-xl border border-frame-border px-3">
        <FieldIcon size={14} className="text-muted-foreground" />
        {value}
      </div>
    </div>
  );
}

function Deploying({ s, pressed }: { s: State; pressed: string | null }) {
  const built = s.log >= BUILD_LOG.length;
  const steps: { label: string; done: boolean; now: boolean; body?: ReactNode }[] = [
    {
      label: "Build shop from main",
      done: built,
      now: !built,
      body: (
        <ol
          className="mt-2.5 flex h-[150px] flex-col justify-end gap-1 overflow-hidden rounded-xl border border-frame-border bg-muted px-3.5 pb-3 font-mono text-[11.5px] leading-[18px]"
          style={{
            maskImage: "linear-gradient(to bottom, transparent, #000 45%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 45%)",
          }}
        >
          {BUILD_LOG.slice(0, s.log).map((line, i) => (
            <li key={line} className="flex animate-fade-up gap-3">
              <span className="text-muted-foreground">00:00:{String(i * 6 + 3).padStart(2, "0")}</span>
              <span className="text-foreground/85">{line}</span>
            </li>
          ))}
        </ol>
      ),
    },
    { label: "Create the Postgres database", done: s.dbReady, now: built && !s.dbReady },
    { label: "Issue HTTPS for shop.example.com", done: s.https, now: s.dbReady && !s.https },
  ];
  return (
    <div className="mx-auto max-w-[540px] pt-8 text-[13px]">
      <ol>
        {steps.map((step, i) => (
          <li key={step.label} className="relative flex gap-3 pb-4">
            {i < steps.length - 1 ? (
              <span aria-hidden className="absolute bottom-1 left-[9px] top-6 w-0.5 rounded-full bg-border" />
            ) : null}
            <StepDot done={step.done} now={step.now} />
            <div className="min-w-0 flex-1">
              <p className={`leading-5 ${step.done || step.now ? "text-foreground" : "text-muted-foreground"}`}>
                {step.label}
              </p>
              {step.body}
            </div>
          </li>
        ))}
      </ol>
      <div className="ml-8 flex items-center justify-between rounded-xl border border-frame-border bg-muted px-3.5 py-2.5">
        <div>
          <p className="font-medium">shop · a1b2c3d</p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <span className={`size-1.5 rounded-full ${s.live ? "bg-success" : "animate-pulse bg-warning"}`} />
            {s.live ? "Live at shop.example.com" : "Building"}
          </p>
        </div>
        <span
          data-demo="visit"
          className={`inline-flex h-8 items-center rounded-full border px-4 text-[12.5px] font-medium transition-[colors,opacity] duration-300 ${press(pressed, "visit")} ${s.live ? "border-input bg-card text-foreground" : "border-frame-border text-muted-foreground opacity-50"}`}
        >
          Visit
        </span>
      </div>
    </div>
  );
}

function StepDot({ done, now }: { done: boolean; now: boolean }) {
  if (done)
    return (
      <span className="relative flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-background">
        <CheckIcon size={11} weight="bold" />
      </span>
    );
  return (
    <span
      className={`relative size-5 shrink-0 rounded-full border-2 bg-canvas ${now ? "animate-pulse border-primary" : "border-border-strong"}`}
    />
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

      {/* The traffic canvas, as the dashboard draws it: the entry server, then
          the replicas as one column of rows. Past four, the last row counts
          the rest. */}
      <div className="mt-4 h-[200px] rounded-xl border border-frame-border bg-muted">
        <div className="relative mx-auto h-full w-[600px]">
          <svg className="absolute left-[208px] top-1/2 -translate-y-1/2" width={72} height={8} aria-hidden>
            <path d="M0 4 H72" fill="none" strokeWidth={1.5} style={{ stroke: "hsl(var(--primary) / 0.55)" }} />
            <circle r={3.5} cy={4} style={{ fill: "hsl(var(--primary))" }}>
              <animate attributeName="cx" from="0" to="72" dur="1.1s" repeatCount="indefinite" />
            </circle>
          </svg>
          <div className="absolute left-0 top-1/2 w-[208px] -translate-y-1/2 rounded-lg border border-frame-border bg-canvas px-3 py-2.5">
            <p className="flex items-center gap-1.5 font-medium">
              <HardDrivesIcon size={13} className="text-muted-foreground" /> server-1
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">203.0.113.10</p>
          </div>
          <div className="absolute bottom-3 left-[280px] right-0 top-3 rounded-lg border border-dashed border-border-strong p-2.5">
            <p className="flex items-center gap-2 text-[12px] leading-[18px]">
              {s.replicas} replicas
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <span className={`size-1.5 rounded-full ${s.ready === s.replicas ? "bg-success" : "bg-warning"}`} />
                {s.ready} healthy
              </span>
            </p>
            <ul className="mt-2 space-y-1.5">
              {PODS.slice(0, s.replicas > 4 ? 3 : s.replicas).map((pod, i) => {
                const up = i < s.ready;
                return (
                  <li
                    key={pod}
                    className="flex h-7 animate-fade-up items-center gap-2 rounded-lg border border-frame-border bg-canvas px-1.5 text-[11px]"
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
                      <CubeIcon size={11} />
                    </span>
                    <span className="min-w-0 flex-1 truncate font-mono">shop-7d9f-{pod}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-muted-foreground">
                      <span className={`size-1.5 rounded-full ${up ? "bg-success" : "animate-pulse bg-warning"}`} />
                      {up ? "Healthy" : "Starting"}
                    </span>
                    <span className={`w-8 shrink-0 text-right tabular-nums ${up && hot ? "text-warning" : "text-muted-foreground"}`}>
                      {up ? `${Math.max(5, cpu + [3, -4, 2, -2, 1][i])}%` : "—"}
                    </span>
                  </li>
                );
              })}
              {s.replicas > 4 ? (
                <li className="flex h-7 animate-fade-up items-center rounded-lg border border-dashed border-border-strong px-2.5 text-[11px] text-muted-foreground">
                  +{s.replicas - 3} more
                </li>
              ) : null}
            </ul>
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

/** The dashboard's Sandboxes page: what the agent's calls leave behind. */
function Sandboxes({
  s,
  pressed,
  compact = false,
}: {
  s: State;
  pressed: string | null;
  /** Beside another window: rows drop the template and keep the status short. */
  compact?: boolean;
}) {
  return (
    <div className="p-6 text-[13px]">
      <p className="text-[19px] font-semibold tracking-tight">Sandboxes</p>
      <p className="mt-1 text-muted-foreground">Each one is its own microVM, next to your app and data.</p>
      <ul className="mt-5 divide-y divide-divider overflow-hidden rounded-xl border border-frame-border">
        <SandboxRow name="ci-7" status="Paused" tone="bg-foreground/25" compact={compact} />
        {s.agent >= 1 ? (
          <SandboxRow
            name="pr-42"
            status={s.agent >= 2 ? (compact ? "Tests pass" : "Running · tests pass") : "Running"}
            tone="bg-success"
            fresh
            compact={compact}
            // The port the agent opened, on the sandbox's own row.
            port={
              s.agent >= 3 ? (
                <span
                  data-demo="preview"
                  className={`inline-flex h-7 shrink-0 animate-fade-up items-center whitespace-nowrap rounded-full border border-input bg-card px-2.5 font-mono text-[11.5px] ${press(pressed, "preview")}`}
                >
                  3000-k2f9.sandbox.example.com ↗
                </span>
              ) : null
            }
          />
        ) : null}
      </ul>
    </div>
  );
}

/** Three dots and a name: a window that isn't Pyo's. */
function WindowBar({ name, dark = false }: { name: string; dark?: boolean }) {
  const dot = dark ? "bg-white/20" : "bg-foreground/15";
  return (
    <div className={`flex h-9 shrink-0 items-center gap-1.5 px-3.5 ${dark ? "border-b border-white/10" : ""}`}>
      <span className={`size-2.5 rounded-full ${dot}`} />
      <span className={`size-2.5 rounded-full ${dot}`} />
      <span className={`size-2.5 rounded-full ${dot}`} />
      <span className={`ml-2 text-[12px] ${dark ? "font-mono text-white/55" : "font-medium text-muted-foreground"}`}>{name}</span>
    </div>
  );
}

/**
 * Draft 1. The agent where it runs: a terminal on your own machine, over
 * the dashboard. It calls Pyo's tools, and the page behind it follows.
 */
function AgentTerminal({ s }: { s: State }) {
  const lines = AGENT.slice(0, s.agent + 1);
  return (
    // Clear of the list above it and of the frame's fade below. On the dark
    // page it's a shade lighter than the page, so it still reads as a window.
    <div className="absolute bottom-[120px] right-8 w-[430px] overflow-hidden rounded-xl border border-white/10 bg-[#0c0c0d] text-[#e8e8e8] shadow-pop dark:border-white/15 dark:bg-[#1b1b1e]">
      <WindowBar name="your machine: ~/shop" dark />
      <ol className="h-[200px] space-y-2 px-4 py-3 font-mono text-[11.5px] leading-[18px]">
        {lines.map((l, i) =>
          l.tool ? (
            <li key={i} className="animate-fade-up">
              <span className="text-[#8ab4ff]">pyo</span> <span className="text-white/45">›</span> {l.tool}{" "}
              <span className="text-white/60">{l.text}</span>
              <span className="flex items-center gap-1.5 pl-3 text-[#5fd38d]">
                <CheckIcon size={10} weight="bold" /> {l.aside}
              </span>
            </li>
          ) : (
            <li key={i} className={`animate-fade-up ${i === 0 ? "" : "text-white/80"}`}>
              {i === 0 ? <span className="text-white/45">you › </span> : <span className="text-white/45">agent › </span>}
              {l.text}
            </li>
          ),
        )}
      </ol>
    </div>
  );
}

/**
 * Draft 2. Two windows: the agent in your editor on the left, Pyo on the
 * right, and MCP between them. The editor's window opens when the tab does.
 */
function SideBySide({ s, pressed }: { s: State; pressed: string | null }) {
  const on = s.page === "agent";
  const lines = AGENT.slice(0, s.agent + 1);
  // A tool is being called: the line between the windows carries it.
  const calling = on && s.agent >= 1 && s.agent <= 3;
  return (
    <div className="flex size-full" style={FADE}>
      <div
        className={`flex shrink-0 overflow-hidden transition-[width,opacity] duration-500 ease-out ${on ? "w-[348px] opacity-100" : "w-0 opacity-0"}`}
      >
        <div className="flex h-full w-[300px] shrink-0 flex-col rounded-t-2xl border-x border-t border-frame-border bg-muted text-[13px]">
          <WindowBar name="Your editor" />
          <div className="min-h-0 flex-1 rounded-t-xl border-t border-frame-border bg-canvas p-4">
            <p className="flex items-center gap-2 font-medium">
              <RobotIcon size={15} className="text-[var(--series-3)]" /> AI agent
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-accent px-1.5 py-0.5 text-[11.5px] font-normal text-muted-foreground">
                <span className="size-1.5 rounded-full bg-success" /> pyo
              </span>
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
        </div>
        {/* MCP, between the two. */}
        <div className="relative w-[48px] shrink-0">
          <svg className="absolute left-0 top-[200px]" width={48} height={8} aria-hidden>
            <path d="M0 4 H48" fill="none" strokeWidth={1.5} style={{ stroke: "hsl(var(--primary) / 0.55)" }} />
            {calling ? (
              <circle r={3.5} cy={4} style={{ fill: "hsl(var(--primary))" }}>
                <animate attributeName="cx" from="0" to="48" dur="0.7s" repeatCount="indefinite" />
              </circle>
            ) : null}
          </svg>
          <span className="absolute left-1/2 top-[176px] -translate-x-1/2 rounded-md bg-accent px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
            MCP
          </span>
        </div>
      </div>
      <Dashboard s={s} pressed={pressed} agent="none" beside />
    </div>
  );
}

function SandboxRow({
  name,
  status,
  tone,
  fresh = false,
  compact = false,
  port,
}: {
  name: string;
  status: string;
  tone: string;
  fresh?: boolean;
  compact?: boolean;
  port?: ReactNode;
}) {
  return (
    <li className={`flex h-11 items-center gap-3 px-3.5 ${fresh ? "animate-fade-up bg-primary/[0.05]" : ""}`}>
      <CubeIcon size={15} className="text-[var(--series-3)]" />
      <span className={`shrink-0 font-medium ${compact ? "w-12" : "w-20"}`}>{name}</span>
      <span className="min-w-0 flex-1 font-mono text-[12px] text-muted-foreground">{compact ? "" : "base"}</span>
      {port}
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[12px] text-muted-foreground">
        <span className={`size-1.5 rounded-full ${tone}`} />
        {status}
      </span>
    </li>
  );
}
