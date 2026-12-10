import {
  ArrowRightIcon,
  CubeIcon,
  DatabaseIcon,
  MagnifyingGlassIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  type Icon,
} from "@phosphor-icons/react";
import { type ReactNode, useState } from "react";
import { FeatureName, GROUPS, IconTile, iconColor, TemplatesShowcase } from "../Features";
import { AskAI } from "./AskAI";

// Review only: three takes on the home page's feature list, picked with
// ?features=1, 2 or 3. Each keeps the templates under it.

const TOTAL = GROUPS.reduce((n, g) => n + g.items.length, 0);

function Section({ children }: { children: ReactNode }) {
  return (
    <section id="features" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        {children}
        <TemplatesShowcase />
      </div>
    </section>
  );
}

function Heading({ title, line }: { title: string; line: string }) {
  return (
    <>
      <h2 className="max-w-2xl text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
        {title}
      </h2>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">{line}</p>
    </>
  );
}

/**
 * 1: no list. The visitor asks their AI, which reads pyo.dev/llms.txt. The
 * ask sits under the stack logos, so here only the templates stay.
 */
export function FeaturesAsk() {
  // The templates bring their own space above them, so only a little more.
  return (
    <section id="features" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 pt-8">
        <TemplatesShowcase />
      </div>
    </section>
  );
}

/** Pyo's four best, beside the ask. Each one is in the docs. */
const BEST: [Icon, string, string][] = [
  [RocketLaunchIcon, "Deploys from Git", "Push code, get a live site with HTTPS."],
  [DatabaseIcon, "Managed databases", "Postgres, MySQL and KV, backed up, with failover."],
  [ShieldCheckIcon, "Built-in firewall", "The OWASP Core Rule Set on every service."],
  [CubeIcon, "AI sandboxes", "MicroVMs that start in under 50 ms."],
];

/** "Ask your AI about Pyo", under the stack logos when feature list 1 is picked. */
export function AskSection() {
  return (
    <section id="ask" className="scroll-mt-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-24 sm:pt-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div>
          <Heading
            title="Ask your AI about Pyo"
            line="Too many features to list. Say what you run, and your AI explains the rest."
          />
          <ul className="mt-8 grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {BEST.map(([icon, title, line], i) => (
              <li key={title} className="flex gap-3">
                <IconTile icon={icon} color={iconColor(i)} />
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium">{title}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{line}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <AskAI />
      </div>
    </section>
  );
}

/** 2: every feature, with a search. Nothing found: ask your AI. */
export function FeaturesSearch() {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const groups = GROUPS.map((g) => ({
    ...g,
    items: term
      ? g.items.filter(([, title]) => title.toLowerCase().includes(term))
      : g.items,
  })).filter((g) => g.items.length);
  const found = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <Section>
      <Heading
        title={`${TOTAL} features, one search away`}
        line="Look for what you need. If it isn't here, ask your AI: it reads all of Pyo's docs."
      />
      <div className="relative mt-8 max-w-xl">
        <MagnifyingGlassIcon
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search features, like backups, domains or logs"
          aria-label="Search features"
          className="h-11 w-full rounded-full border border-input bg-field pl-10 pr-4 text-[14px] shadow-field outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-input-hover focus:border-ring"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-muted-foreground">
          {term ? `${found} of ${TOTAL}` : null}
        </span>
      </div>

      {/* A fixed floor, so the page below doesn't jump while typing. */}
      <div className="mt-10 min-h-[320px]">
        {found ? (
          <div className="columns-1 gap-10 sm:columns-2 lg:columns-4">
            {groups.map((g, gi) => (
              <div key={g.id} className="mb-8 break-inside-avoid">
                <h3 className="text-[13px] font-medium text-muted-foreground">{g.title}</h3>
                <ul className="mt-3 space-y-2.5">
                  {g.items.map(([icon, title, page], i) => (
                    <li key={title}>
                      <FeatureName icon={icon} color={iconColor(i + gi)} title={title} page={page} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-3xl">
            <p className="text-[15px]">
              Nothing here for <span className="font-medium">"{q.trim()}"</span>. Ask your AI. It
              reads all of Pyo's docs and checks this first.
            </p>
            <div className="mt-4">
              <AskAI compact about={q} />
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

/** 3: a card per group, three features each, and the ask bar on top. */
export function FeaturesGroups() {
  return (
    <Section>
      <Heading
        title="A modern cloud platform, on hardware you own or rent"
        line={`${TOTAL} features in ${GROUPS.length} groups. For the rest, ask your AI about Pyo.`}
      />
      <div className="mt-8 max-w-4xl">
        <AskAI compact />
      </div>
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {GROUPS.map((g, gi) => (
          <li key={g.id} className="flex flex-col rounded-2xl border border-frame-border bg-muted p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-[16px] font-semibold tracking-tight">{g.title}</h3>
              <span className="text-[12px] text-muted-foreground">{g.items.length}</span>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{g.body}</p>
            <ul className="mt-4 space-y-2.5">
              {g.items.slice(0, 3).map(([icon, title], i) => (
                <li key={title} className="flex items-center gap-2.5 text-[13.5px]">
                  <IconTile icon={icon} color={iconColor(i + gi)} />
                  <span className="min-w-0 truncate">{title}</span>
                </li>
              ))}
            </ul>
            <a
              href={`/docs`}
              className="mt-auto inline-flex items-center gap-1 pt-4 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {g.items.length - 3} more in the docs
              <ArrowRightIcon size={12} />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
