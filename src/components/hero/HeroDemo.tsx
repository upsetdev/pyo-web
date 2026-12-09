import { GitBranchIcon, RobotIcon, type Icon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { BrowserBar, HeroCopy, MiniSite } from "./shared";

// Variant 2: what using Pyo looks like. A terminal plays out a push, then an
// AI agent's turn, and the result opens as a live page. The tabs switch
// between the two by themselves until someone picks one.

type Line =
  | { kind: "cmd"; text: string }
  | { kind: "ok"; text: string; aside: string }
  | { kind: "tool"; text: string; aside: string }
  | { kind: "ask"; text: string }
  | { kind: "say"; text: string };

type Tab = {
  id: string;
  label: string;
  icon: Icon;
  lines: Line[];
  url: string;
};

const TABS: Tab[] = [
  {
    id: "push",
    label: "You push code",
    icon: GitBranchIcon,
    url: "shop.example.com",
    lines: [
      { kind: "cmd", text: "git push" },
      { kind: "ok", text: "Built with your Dockerfile", aside: "from main" },
      { kind: "ok", text: "Postgres database ready", aside: "backed up" },
      { kind: "ok", text: "Firewall on", aside: "OWASP rules" },
      { kind: "ok", text: "HTTPS certificate issued", aside: "Let's Encrypt" },
      { kind: "say", text: "Live at https://shop.example.com" },
    ],
  },
  {
    id: "agent",
    label: "Your AI agent",
    icon: RobotIcon,
    url: "3000-k2f9.sandbox.example.com",
    lines: [
      { kind: "ask", text: "Try this pull request and show me the result." },
      { kind: "tool", text: "create_sandbox", aside: "microVM in under 50 ms" },
      { kind: "tool", text: "exec  npm test", aside: "128 passed" },
      { kind: "tool", text: "open_port  3000", aside: "live preview" },
      { kind: "say", text: "Tests pass. Preview at https://3000-k2f9.sandbox.example.com" },
    ],
  },
];

const LINE_MS = 700;
const HOLD_MS = 3800;

export function HeroDemo() {
  const [tab, setTab] = useState(0);
  const [shown, setShown] = useState(1);
  /** Picked by hand: stays on that tab and replays it. */
  const [pinned, setPinned] = useState(false);
  const lines = TABS[tab].lines;
  const done = shown >= lines.length;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(lines.length);
      return;
    }
    const timer = setTimeout(
      () => {
        if (!done) return setShown((n) => n + 1);
        if (!pinned) setTab((t) => (t + 1) % TABS.length);
        setShown(1);
      },
      done ? HOLD_MS : LINE_MS,
    );
    return () => clearTimeout(timer);
  }, [shown, done, pinned, lines.length]);

  const pick = (i: number) => {
    setPinned(true);
    setTab(i);
    setShown(1);
  };

  return (
    <section>
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-12 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <HeroCopy align="left" />

        <div className="relative animate-fade-up [animation-delay:120ms] lg:mb-24">
          <div className="overflow-hidden rounded-2xl border border-frame-border bg-muted">
            <div
              role="tablist"
              aria-label="Who deploys"
              className="flex gap-1 border-b border-frame-border p-1.5"
            >
              {TABS.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={i === tab}
                  onClick={() => pick(i)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium transition-colors ${i === tab ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <t.icon size={14} />
                  {t.label}
                </button>
              ))}
            </div>
            <ol
              key={tab}
              className="h-[264px] space-y-2.5 p-5 font-mono text-[12.5px] leading-relaxed sm:h-[248px] lg:h-[300px]"
            >
              {lines.slice(0, shown).map((line, i) => (
                <LineView key={i} line={line} />
              ))}
            </ol>
          </div>

          <div
            className={`mt-3 w-full overflow-hidden rounded-2xl border border-frame-border bg-muted transition-[opacity,translate] duration-500 sm:w-[300px] lg:absolute lg:-bottom-24 lg:-right-3 xl:-right-8 lg:mt-0 lg:w-[260px] lg:bg-canvas ${done ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
            aria-hidden={!done}
          >
            <BrowserBar url={TABS[tab].url} />
            <MiniSite live={done} />
          </div>
        </div>
      </div>
    </section>
  );
}

function LineView({ line }: { line: Line }) {
  const base = "flex animate-fade-up items-baseline gap-2.5";
  switch (line.kind) {
    case "cmd":
      return (
        <li className={base}>
          <span className="select-none text-muted-foreground">$</span>
          <span>{line.text}</span>
        </li>
      );
    case "ok":
      return (
        <li className={base}>
          <span className="text-success">✓</span>
          <span className="min-w-0 flex-1 truncate">{line.text}</span>
          <span className="hidden text-muted-foreground sm:inline">{line.aside}</span>
        </li>
      );
    case "tool":
      return (
        <li className={base}>
          <span className="text-primary">→</span>
          <span className="min-w-0 flex-1 truncate">
            <span className="text-muted-foreground">pyo · </span>
            {line.text}
          </span>
          <span className="hidden text-muted-foreground sm:inline">{line.aside}</span>
        </li>
      );
    case "ask":
      return (
        <li className={`${base} font-sans text-[13.5px]`}>
          <span className="shrink-0 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            You
          </span>
          <span>{line.text}</span>
        </li>
      );
    case "say":
      return (
        <li className={`${base} font-medium text-success`}>
          <span>●</span>
          <span className="min-w-0 break-all">{line.text}</span>
        </li>
      );
  }
}
