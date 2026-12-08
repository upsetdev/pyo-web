import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScreenFrame } from "./Screen";
import { TourDrawing, type Drawn } from "./TourDiagrams";

const STEPS: {
  name: Drawn;
  label: string;
  title: string;
  body: string;
  link?: { href: "/templates"; label: string };
}[] = [
  {
    name: "deploy",
    label: "Deploy",
    title: "Deploy from Git, an image or a template",
    body: "Paste a repository, an image or a Compose file, or pick a template. A repository is built with its Dockerfile, or with the framework detected. Import your services from another platform in one go.",
  },
  {
    name: "service",
    label: "Services",
    title: "See how requests reach each service",
    body: "The entry server, the replicas and their health, with requests, errors and response time for the last 24 hours. Restart, scale or roll back from the same page.",
  },
  {
    name: "analytics",
    label: "Observability",
    title: "See what's happening",
    body: "Traffic, errors, live logs and resource use for everything you run.",
  },
  {
    name: "clusters",
    label: "Clusters",
    title: "Start with one server, add more as you grow",
    body: "Any VPS, dedicated server or machine under your desk. Set up Tailscale once, and every cluster joins your tailnet.",
  },
  {
    name: "database",
    label: "Databases",
    title: "Postgres, MySQL and KV, built in",
    body: "Replicas, scheduled backups and point-in-time restore. KV speaks Redis.",
  },
  {
    name: "templates",
    label: "Templates",
    title: "Ready to run in one click",
    body: "WordPress, Ghost, n8n, Ollama and more.",
    link: { href: "/templates", label: "See all templates" },
  },
];

/** How long a page shows before the next one, until a tab is picked by hand. */
const TURN = 6000;

/**
 * A walk through Pyo: tabs over one large drawing, one for each page. It
 * moves to the next by itself until someone picks a tab.
 */
export function Tour() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLElement>(null);

  // The tabs scroll sideways when they don't fit. An arrow shows on a side
  // that has more, and the row fades out toward it.
  const scroller = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const clip = useCallback(() => {
    const s = scroller.current;
    if (!s) return;
    setMore({ left: s.scrollLeft > 1, right: s.scrollLeft + s.clientWidth < s.scrollWidth - 1 });
  }, []);
  useEffect(() => {
    clip();
    const resized = new ResizeObserver(clip);
    if (scroller.current) resized.observe(scroller.current);
    return () => resized.disconnect();
  }, [clip]);
  // Keep the current tab in view. Only the row moves, never the page.
  useEffect(() => {
    const s = scroller.current;
    const tab = s?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!s || !tab) return;
    const left = tab.offsetLeft - 28;
    const right = tab.offsetLeft + tab.offsetWidth + 28;
    if (left < s.scrollLeft) s.scrollTo({ left, behavior: "smooth" });
    else if (right > s.scrollLeft + s.clientWidth) s.scrollTo({ left: right - s.clientWidth, behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only while the tour is on screen.
    let timer: ReturnType<typeof setInterval> | undefined;
    const seen = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => setActive((i) => (i + 1) % STEPS.length), TURN);
    });
    if (root.current) seen.observe(root.current);
    return () => {
      clearInterval(timer);
      seen.disconnect();
    };
  }, [held]);

  return (
    <section ref={root} id="screenshots" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <h2 className="max-w-2xl text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
          Everything you run, in one dashboard
        </h2>

        <div className="relative mt-8">
          {more.left ? (
            <TabArrow side="left" onClick={() => scroller.current?.scrollBy({ left: -160, behavior: "smooth" })} />
          ) : null}
          {/* No scrolling up and down: without overflow-y-hidden a finger can drag the row that way. */}
          <div
            ref={scroller}
            onScroll={clip}
            className="overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={
              more.left || more.right
                ? {
                    maskImage: `linear-gradient(to right, ${more.left ? "transparent, black 28px" : "black"}, ${more.right ? "black calc(100% - 28px), transparent" : "black"})`,
                  }
                : undefined
            }
          >
            <div role="tablist" aria-label="Dashboard pages" className="flex w-max min-w-full gap-6 border-b border-divider">
              {STEPS.map((step, i) => (
                <button
                  key={step.name}
                  type="button"
                  role="tab"
                  id={`tour-tab-${step.name}`}
                  aria-selected={active === i}
                  aria-controls="tour-panel"
                  onClick={() => {
                    setActive(i);
                    setHeld(true);
                  }}
                  className={`-mb-px h-11 shrink-0 border-b-2 text-[14px] font-medium transition-colors ${
                    active === i
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>
          {more.right ? (
            <TabArrow side="right" onClick={() => scroller.current?.scrollBy({ left: 160, behavior: "smooth" })} />
          ) : null}
        </div>

        <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${STEPS[active].name}`}>
          {/* Every page's text shares one cell, so the tallest sets the height
              and nothing below moves when the tab changes. */}
          <div className="grid pt-7">
            {STEPS.map((step, i) => (
              <div
                key={step.name}
                aria-hidden={active !== i}
                className={`col-start-1 row-start-1 grid gap-x-12 gap-y-2 transition-opacity duration-300 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] ${
                  active === i ? "" : "invisible opacity-0"
                }`}
              >
                <h3 className="text-balance text-[22px] font-semibold leading-snug tracking-tight sm:text-[26px]">
                  {step.title}
                </h3>
                <div>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{step.body}</p>
                  {step.link ? (
                    <Link
                      to={step.link.href}
                      tabIndex={active === i ? undefined : -1}
                      className="group/link mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-foreground/85 hover:text-foreground"
                    >
                      {step.link.label}
                      <ArrowRightIcon
                        size={12}
                        className="transition-transform group-hover/link:translate-x-0.5"
                      />
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <ScreenFrame className="relative mt-8 aspect-[1430/900]">
            {STEPS.map((step, i) => (
              <div
                key={step.name}
                aria-hidden={active !== i}
                className={`absolute inset-0 transition-opacity duration-500 ${active === i ? "opacity-100" : "opacity-0"}`}
              >
                {/* A drawing plays only while its page shows, from the start each time. */}
                {active === i ? <TourDrawing name={step.name} /> : null}
              </div>
            ))}
          </ScreenFrame>
        </div>
      </div>
    </section>
  );
}

/** Scrolls the tabs toward the side that has more, as in the dashboard. */
function TabArrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onClick}
      className={`absolute inset-y-0 z-[3] my-auto flex h-6 w-6 items-center justify-center rounded-full border border-input bg-card text-muted-foreground shadow-sm hover:text-foreground ${side === "left" ? "left-0" : "right-0"}`}
    >
      {side === "left" ? <CaretLeftIcon size={11} /> : <CaretRightIcon size={11} />}
    </button>
  );
}
