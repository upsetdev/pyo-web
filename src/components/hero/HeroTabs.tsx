import { CheckIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Logo } from "../Logo";
import { HeroCopy } from "./shared";

// Variant 4: what Pyo does, one tab at a time. Each tab plays a short setup
// in a Pyo window: three steps, the log of the last one, and what it made.
// The tabs move on by themselves until someone picks one.

type Play = {
  tab: string;
  steps: [string, string, string];
  log: string[];
  name: string;
  /** While the log runs, then once it's done. */
  status: [string, string];
  action: string;
};

const PLAYS: Play[] = [
  {
    tab: "Deploy",
    steps: ["Connect GitHub", "Pick a repository", "Deploy shop"],
    log: [
      "Cloning acme/shop at a1b2c3d",
      "Found a Dockerfile",
      "Building the image",
      "RUN npm run build",
      "Starting 2 replicas",
      "Health check passed",
      "Certificate issued for shop.example.com",
    ],
    name: "shop · a1b2c3d",
    status: ["Building", "Live"],
    action: "Visit",
  },
  {
    tab: "Database",
    steps: ["Pick Postgres", "Choose a size", "Create shop-db"],
    log: [
      "Creating the primary on server-1",
      "Creating a replica on server-2",
      "The replica is streaming",
      "Daily backups scheduled",
      "First backup done",
      "Connection details ready",
    ],
    name: "shop-db · Postgres",
    status: ["Creating", "Ready"],
    action: "Connect",
  },
  {
    tab: "Firewall",
    steps: ["Open shop", "Turn on the firewall", "Watch requests"],
    log: [
      "GET  /            200",
      "GET  /checkout    200",
      "POST /login       403  SQL injection",
      "GET  /products    200",
      "GET  /.env        403  Blocked path",
      "POST /search      403  Cross-site scripting",
    ],
    name: "shop · firewall",
    status: ["Starting", "3 attacks blocked"],
    action: "Rules",
  },
  {
    tab: "Sandboxes",
    steps: ["Connect your AI agent", "Pick a template", "Run the tests"],
    log: [
      "create_sandbox base",
      "microVM ready in under 50 ms",
      "exec git clone acme/shop",
      "exec npm test",
      "128 tests passed",
      "open_port 3000",
    ],
    name: "sandbox k2f9 · base",
    status: ["Starting", "Preview ready"],
    action: "Open",
  },
];

const TICK = 520;
/** Ticks the finished tab stays up before the next. */
const HOLD = 7;

/** Two steps, then the log line by line, then the hold. */
const ticks = (play: Play) => 2 + play.log.length + HOLD;

export function HeroTabs() {
  const [tab, setTab] = useState(0);
  const [t, setT] = useState(0);
  const [pinned, setPinned] = useState(false);
  const play = PLAYS[tab];
  const total = ticks(play);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(total - HOLD);
      return;
    }
    const timer = setTimeout(() => {
      if (t < total) return setT(t + 1);
      if (!pinned) setTab((i) => (i + 1) % PLAYS.length);
      setT(0);
    }, TICK);
    return () => clearTimeout(timer);
  }, [t, total, pinned]);

  const pick = (i: number) => {
    setPinned(true);
    setTab(i);
    setT(0);
  };

  const lines = Math.max(0, Math.min(play.log.length, t - 2));
  const done = lines === play.log.length;

  return (
    <section>
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:pt-24">
        <HeroCopy />

        <div className="mt-14 animate-fade-up [animation-delay:120ms]">
          <div
            role="tablist"
            aria-label="What Pyo does"
            className="grid grid-cols-4 border-y border-frame-border"
          >
            {PLAYS.map((p, i) => (
              <button
                key={p.tab}
                type="button"
                role="tab"
                aria-selected={i === tab}
                onClick={() => pick(i)}
                className={`relative h-11 border-frame-border px-2 text-left font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors sm:px-4 sm:text-[12px] [&:not(:first-child)]:border-l ${i === tab ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <span className="mr-2 hidden text-muted-foreground sm:inline">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {p.tab}
                {i === tab ? (
                  <span
                    aria-hidden
                    className="absolute -bottom-px left-0 h-px bg-foreground transition-[width] ease-linear"
                    style={{
                      width: `${(Math.min(t, total) / total) * 100}%`,
                      transitionDuration: t === 0 ? "0ms" : `${TICK}ms`,
                    }}
                  />
                ) : null}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-frame-border bg-muted p-1.5">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="flex items-center gap-2 text-[13px]">
                <Logo showName={false} markClassName="h-[18px] w-[18px]" />
                <span className="text-muted-foreground">/</span>
                <span className="text-muted-foreground">Acme</span>
                <span className="text-muted-foreground">/</span>
                <span className="font-medium">shop</span>
              </span>
              <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                A
              </span>
            </div>

            <div className="rounded-xl border border-frame-border bg-canvas px-4 py-8 sm:px-6 sm:py-12">
              <ol key={tab} className="mx-auto max-w-[480px]">
                {play.steps.map((step, i) => {
                  const state = i < 2 ? (t > i ? "done" : "wait") : done ? "done" : t >= 2 ? "now" : "wait";
                  return (
                    <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
                      {i < 2 ? (
                        <span aria-hidden className="absolute left-[9px] top-6 h-[calc(100%-26px)] w-px bg-border-strong" />
                      ) : null}
                      <Dot state={state} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] leading-5 text-muted-foreground">
                          Step {i + 1} of 3 ·{" "}
                          <span className={state === "wait" ? "" : "text-foreground"}>{step}</span>
                        </p>
                        {i === 2 ? <Run play={play} lines={lines} done={done} /> : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Dot({ state }: { state: "done" | "now" | "wait" }) {
  if (state === "done")
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-background">
        <CheckIcon size={11} weight="bold" />
      </span>
    );
  return (
    <span
      className={`size-5 shrink-0 rounded-full border ${state === "now" ? "border-primary" : "border-border-strong"}`}
    />
  );
}

/** The last step's box: its log, and what it made. */
function Run({ play, lines, done }: { play: Play; lines: number; done: boolean }) {
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-frame-border bg-muted">
      <ol
        className="flex h-[150px] flex-col justify-end gap-1 overflow-hidden px-3.5 pb-3 font-mono text-[11.5px] leading-[18px]"
        style={{
          maskImage: "linear-gradient(to bottom, transparent, #000 40%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 40%)",
        }}
      >
        {play.log.slice(0, lines).map((line, i) => (
          <li key={i} className="flex min-w-0 animate-fade-up gap-3 whitespace-pre">
            <span className="text-muted-foreground">00:00:{String(i * 3 + 2).padStart(2, "0")}</span>
            <span className={`min-w-0 truncate ${/ 403 /.test(line) ? "text-[var(--series-3)]" : "text-foreground/85"}`}>
              {line}
            </span>
          </li>
        ))}
      </ol>
      <div className="m-1.5 mt-0 flex items-center justify-between gap-3 rounded-lg border border-frame-border bg-canvas px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium">{play.name}</p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <span
              className={`size-1.5 rounded-full ${done ? "bg-success" : "animate-pulse bg-warning"}`}
            />
            {done ? play.status[1] : play.status[0]}
          </p>
        </div>
        <span
          className={`inline-flex h-8 shrink-0 items-center rounded-full border px-3.5 text-[12px] font-medium transition-colors duration-500 ${done ? "border-input bg-card text-foreground" : "border-frame-border text-muted-foreground/60"}`}
        >
          {play.action}
        </span>
      </div>
    </div>
  );
}
