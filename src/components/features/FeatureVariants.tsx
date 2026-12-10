import {
  CubeIcon,
  DatabaseIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  type Icon,
} from "@phosphor-icons/react";
import { IconTile, iconColor, TemplatesShowcase } from "../Features";
import { AskAI } from "./AskAI";

// The home page's features: no list. Visitors ask their AI about Pyo, which
// reads pyo.dev/llms.txt. The ask sits under the stack logos, and the
// templates keep the place the feature list had.

/** Pyo's four best, beside the ask. Each one is in the docs. */
const BEST: [Icon, string][] = [
  [RocketLaunchIcon, "Deploys from Git"],
  [DatabaseIcon, "Managed databases"],
  [ShieldCheckIcon, "Built-in firewall"],
  [CubeIcon, "AI sandboxes"],
];

/** "Ask your AI about Pyo", under the stack logos. */
export function AskSection() {
  return (
    <section id="ask" className="scroll-mt-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-24 sm:pt-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div>
          <h2 className="max-w-2xl text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
            Ask your AI about Pyo
          </h2>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">
            Too many features to list. Say what you run, and your AI explains the rest.
          </p>
          {/* Phones go straight from the line to the ask. */}
          <ul className="mt-8 hidden gap-x-6 gap-y-3 sm:grid sm:grid-cols-2">
            {BEST.map(([icon, title], i) => (
              <li key={title} className="flex items-center gap-3 text-[14px] font-medium">
                <IconTile icon={icon} color={iconColor(i)} />
                {title}
              </li>
            ))}
          </ul>
        </div>
        <AskAI />
      </div>
    </section>
  );
}

/** The templates, where the feature list was. */
export function TemplatesSection() {
  // The templates bring their own space above them, so only a little more.
  return (
    <section id="features" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 pt-8">
        <TemplatesShowcase />
      </div>
    </section>
  );
}
