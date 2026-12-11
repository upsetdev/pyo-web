import { ArrowRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScreenFrame, ScreenImage } from "../Screen";
import { TourDrawing, type Drawn } from "../TourDiagrams";
import { FlatDrawing } from "./FlatDrawings";

// Review only: takes on "Everything you run, in one dashboard", picked with
// ?tour=1 to 4. 1 shows real screenshots, 2 puts the tabs beside the picture,
// 3 keeps the drawings with four tabs and a link to each one's docs, 4 draws
// every page flat, as hero 1 is.

/** How long a page shows before the next one, until a tab is picked by hand. */
const TURN = 6000;

/** Moves to the next page while the section is on screen, until a tab is picked. */
function useTour(count: number) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const seen = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => setActive((i) => (i + 1) % count), TURN);
    });
    if (root.current) seen.observe(root.current);
    return () => {
      clearInterval(timer);
      seen.disconnect();
    };
  }, [held, count]);
  const pick = (i: number) => {
    setActive(i);
    setHeld(true);
  };
  return { active, pick, root };
}

function Section({ root, children }: { root: React.RefObject<HTMLElement | null>; children: ReactNode }) {
  return (
    <section ref={root} id="screenshots" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <h2 className="max-w-2xl text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
          Everything you run, in one dashboard
        </h2>
        {children}
      </div>
    </section>
  );
}

/** The tabs as in the current tour: text with a line under the active one. */
function Tabs({ labels, active, pick }: { labels: string[]; active: number; pick: (i: number) => void }) {
  return (
    <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div role="tablist" aria-label="Dashboard pages" className="flex w-max min-w-full gap-6 border-b border-divider">
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={active === i}
            onClick={() => pick(i)}
            className={`-mb-px h-11 shrink-0 border-b-2 text-[14px] font-medium transition-colors ${
              active === i
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One line of text per page, all in one cell so the tallest sets the height. */
function Lines({ items, active }: { items: { title: string; body: string; link?: Docs }[]; active: number }) {
  return (
    <div className="grid pt-7">
      {items.map((item, i) => (
        <div
          key={item.title}
          aria-hidden={active !== i}
          className={`col-start-1 row-start-1 grid gap-x-12 gap-y-2 transition-opacity duration-300 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] ${
            active === i ? "" : "invisible opacity-0"
          }`}
        >
          <h3 className="text-balance text-[22px] font-semibold leading-snug tracking-tight sm:text-[26px]">
            {item.title}
          </h3>
          <div>
            <p className="text-[15px] leading-relaxed text-muted-foreground">{item.body}</p>
            {item.link ? <More link={item.link} hidden={active !== i} /> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

type Docs = { href: string; label: string };

function More({ link, hidden = false }: { link: Docs; hidden?: boolean }) {
  return (
    <a
      href={link.href}
      tabIndex={hidden ? -1 : undefined}
      className="group/link mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-foreground/85 hover:text-foreground"
    >
      {link.label}
      <ArrowRightIcon size={12} className="transition-transform group-hover/link:translate-x-0.5" />
    </a>
  );
}

/** Pictures stacked in one frame, the active one showing. */
function Stage({ count, active, render, className = "" }: { count: number; active: number; render: (i: number) => ReactNode; className?: string }) {
  return (
    <ScreenFrame className={`relative aspect-[1430/900] ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          aria-hidden={active !== i}
          className={`absolute inset-0 transition-opacity duration-500 ${active === i ? "opacity-100" : "opacity-0"}`}
        >
          {render(i)}
        </div>
      ))}
    </ScreenFrame>
  );
}

/** 1: the real dashboard, page by page. */
const SCREENS: { label: string; screen: string; title: string; body: string; alt: string }[] = [
  { label: "Overview", screen: "overview", title: "Every project at a glance", body: "Projects, recent deploys and domains on one page.", alt: "The Pyo dashboard overview, with projects, recent deployments and domains" },
  { label: "Deploys", screen: "deployments", title: "Every deploy, and who made it", body: "Each deploy with its commit, status and time. Roll back in one click.", alt: "A project's deployments in the Pyo dashboard" },
  { label: "Observability", screen: "analytics", title: "See what's happening", body: "Traffic, errors, live logs and resource use.", alt: "Traffic and errors for a service in the Pyo dashboard" },
  { label: "Clusters", screen: "clusters", title: "Start with one server, add more as you grow", body: "Any VPS, dedicated server or machine under your desk.", alt: "The servers of a cluster in the Pyo dashboard" },
  { label: "Databases", screen: "database", title: "Postgres, MySQL and KV, built in", body: "Replicas, scheduled backups and point-in-time restore.", alt: "A Postgres database with its replicas and backups in the Pyo dashboard" },
  { label: "Templates", screen: "templates", title: "Ready to run in one click", body: "WordPress, Ghost, n8n, Ollama and more.", alt: "One-click templates in the Pyo dashboard" },
];

export function TourScreens() {
  const { active, pick, root } = useTour(SCREENS.length);
  return (
    <Section root={root}>
      <div className="mt-8">
        <Tabs labels={SCREENS.map((s) => s.label)} active={active} pick={pick} />
      </div>
      <Lines items={SCREENS} active={active} />
      <Stage
        className="mt-8"
        count={SCREENS.length}
        active={active}
        render={(i) => <ScreenImage name={SCREENS[i].screen} alt={SCREENS[i].alt} />}
      />
    </Section>
  );
}

/** The drawings, as the current tour has them. */
const DRAWN: { name: Drawn; label: string; title: string; body: string; link?: Docs }[] = [
  { name: "deploy", label: "Deploy", title: "Deploy from Git, an image or a template", body: "Paste a repository, an image or a Compose file, or pick a template.", link: { href: "/docs/deploy", label: "Read about deploys" } },
  { name: "service", label: "Services", title: "See how requests reach each service", body: "Replicas, health, requests and errors on one page." },
  { name: "analytics", label: "Observability", title: "See what's happening", body: "Traffic, errors, live logs and resource use.", link: { href: "/docs/observability", label: "Read about observability" } },
  { name: "clusters", label: "Clusters", title: "Start with one server, add more as you grow", body: "Any VPS, dedicated server or machine under your desk.", link: { href: "/docs/clusters", label: "Read about clusters" } },
  { name: "database", label: "Databases", title: "Postgres, MySQL and KV, built in", body: "Replicas, scheduled backups and point-in-time restore.", link: { href: "/docs/databases", label: "Read about databases" } },
  { name: "templates", label: "Templates", title: "Ready to run in one click", body: "WordPress, Ghost, n8n, Ollama and more.", link: { href: "/templates", label: "See all templates" } },
];

/** 2: the pages as a list beside the picture. The active one opens to its line. */
export function TourSide() {
  const { active, pick, root } = useTour(DRAWN.length);
  return (
    <Section root={root}>
      {/* Phones: the tabs above, as now. */}
      <div className="mt-8 lg:hidden">
        <Tabs labels={DRAWN.map((d) => d.label)} active={active} pick={pick} />
        <Lines items={DRAWN} active={active} />
      </div>
      <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
        <ul role="tablist" aria-label="Dashboard pages" className="hidden lg:block">
          {DRAWN.map((d, i) => {
            const on = active === i;
            return (
              <li key={d.name} className="border-b border-divider first:border-t">
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => pick(i)}
                  className={`relative w-full py-4 pl-4 text-left transition-colors ${on ? "" : "hover:bg-accent/40"}`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-3 left-0 w-0.5 rounded-full transition-colors ${on ? "bg-foreground" : "bg-transparent"}`}
                  />
                  <span className={`block text-[15px] font-medium transition-colors ${on ? "text-foreground" : "text-muted-foreground"}`}>
                    {d.title}
                  </span>
                  <span
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                  >
                    <span className="min-h-0 overflow-hidden">
                      <span className="block pt-1.5 text-[14px] leading-relaxed text-muted-foreground">{d.body}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <Stage count={DRAWN.length} active={active} render={(i) => (active === i ? <TourDrawing name={DRAWN[i].name} /> : null)} />
      </div>
    </Section>
  );
}

/** 3: four pages, each with a link to its docs. */
const FOUR = DRAWN.filter((d) => ["deploy", "analytics", "database", "clusters"].includes(d.name));

export function TourFour() {
  const { active, pick, root } = useTour(FOUR.length);
  return (
    <Section root={root}>
      <div className="mt-8">
        <Tabs labels={FOUR.map((d) => d.label)} active={active} pick={pick} />
      </div>
      <Lines items={FOUR} active={active} />
      <Stage
        className="mt-8"
        count={FOUR.length}
        active={active}
        render={(i) => (active === i ? <TourDrawing name={FOUR[i].name} /> : null)}
      />
    </Section>
  );
}

/** 4: the six pages, drawn flat as hero 1 is. */
export function TourFlat() {
  const { active, pick, root } = useTour(DRAWN.length);
  return (
    <Section root={root}>
      <div className="mt-8">
        <Tabs labels={DRAWN.map((d) => d.label)} active={active} pick={pick} />
      </div>
      <Lines items={DRAWN.map(({ link: _, ...d }) => d)} active={active} />
      <Stage
        className="mt-8"
        count={DRAWN.length}
        active={active}
        render={(i) => (active === i ? <FlatDrawing name={DRAWN[i].name} /> : null)}
      />
    </Section>
  );
}
