import { CheckIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { site } from "~/config/site";
import { ButtonLink, RouteButton } from "../Button";

// What every hero variant shares: the headline, the line under it, the
// buttons, and a step timer for the picture.

const FACTS = ["Open source", "Free to self-host", "No lock-in"];

export function HeroCopy({ align = "center" }: { align?: "center" | "left" }) {
  const left = align === "left";
  return (
    <div
      className={`flex animate-fade-up flex-col ${left ? "items-start text-left" : "mx-auto max-w-4xl items-center text-center"}`}
    >
      {/* The headline and line from main's Hero, word for word. */}
      <h1
        className={`font-semibold leading-[1.22] tracking-[-0.03em] ${left ? "text-[31px] max-[384px]:text-[29px] max-[370px]:text-[27px] max-[340px]:text-[25px] sm:text-[44px] lg:text-[42px] xl:text-[50px]" : "text-[31px] max-[384px]:text-[29px] max-[370px]:text-[27px] max-[340px]:text-[25px] sm:text-[48px] md:text-[60px]"}`}
      >
        Agentic infra <br />
        on hardware you control
      </h1>
      <p
        className={`mt-5 text-[16px] leading-relaxed text-muted-foreground max-sm:text-foreground/90 sm:text-[18px] ${left ? "max-w-lg" : "max-w-2xl text-balance"}`}
      >
        Stop paying premiums for cloud platforms.
      </p>
      <div
        className={`mt-8 flex flex-wrap items-center gap-3 ${left ? "" : "justify-center"}`}
      >
        <RouteButton to="/" hash="install">
          Deploy now
        </RouteButton>
        <ButtonLink href={site.demoUrl} variant="secondary">
          Live demo
        </ButtonLink>
      </div>
      <ul
        className={`mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted-foreground ${left ? "" : "justify-center"}`}
      >
        {FACTS.map((fact) => (
          <li key={fact} className="inline-flex items-center gap-1.5">
            <CheckIcon size={13} weight="bold" className="text-success" />
            {fact}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Steps through the picture's stages and starts over, each held for its
 * duration in ms. With reduced motion it holds the last, finished stage.
 */
export function useSteps(durations: readonly number[], run = true) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(durations.length - 1);
      return;
    }
    if (!run) return;
    const timer = setTimeout(
      () => setStep((s) => (s + 1) % durations.length),
      durations[step],
    );
    return () => clearTimeout(timer);
  }, [step, run, durations]);
  return [step, setStep] as const;
}

/** A browser window's top bar, with the address. */
export function BrowserBar({ url }: { url: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-frame-border px-3 py-2">
      <span className="flex gap-1" aria-hidden>
        <span className="size-2 rounded-full bg-foreground/15" />
        <span className="size-2 rounded-full bg-foreground/15" />
        <span className="size-2 rounded-full bg-foreground/15" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-md bg-foreground/[0.05] px-2 py-1 font-mono text-[11px] text-muted-foreground">
        <LockGlyph />
        <span className="truncate text-foreground/80">{url}</span>
      </span>
    </div>
  );
}

function LockGlyph() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 shrink-0 text-success" aria-hidden>
      <path
        d="M3.5 5V3.75a2.5 2.5 0 0 1 5 0V5M2.75 5h6.5c.41 0 .75.34.75.75v4.5c0 .41-.34.75-.75.75h-6.5A.75.75 0 0 1 2 10.25v-4.5c0-.41.34-.75.75-.75Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

/** A small shop page in the browser: grey blocks until `live`, then colour. */
export function MiniSite({ live }: { live: boolean }) {
  const tint = (color: string) =>
    `transition-colors duration-700 ${live ? color : "bg-foreground/[0.06]"}`;
  return (
    <div className="space-y-2.5 p-3" aria-hidden>
      <div className="flex items-center justify-between">
        <span className={`h-2 w-12 rounded-full ${tint("bg-foreground/70")}`} />
        <span className="flex gap-1.5">
          <span className={`h-1.5 w-6 rounded-full ${tint("bg-foreground/25")}`} />
          <span className={`h-1.5 w-6 rounded-full ${tint("bg-foreground/25")}`} />
          <span className={`h-1.5 w-6 rounded-full ${tint("bg-primary")}`} />
        </span>
      </div>
      <div className={`h-14 rounded-md ${tint("bg-primary/15")}`} />
      <div className="grid grid-cols-3 gap-1.5">
        <span className={`h-9 rounded-md ${tint("bg-[var(--icon-pink)]/25")}`} />
        <span className={`h-9 rounded-md ${tint("bg-[var(--icon-yellow)]/25")}`} />
        <span className={`h-9 rounded-md ${tint("bg-success/25")}`} />
      </div>
    </div>
  );
}
