import {
  CheckIcon,
  CubeIcon,
  DatabaseIcon,
  GitBranchIcon,
  HardDrivesIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  type Icon,
} from "@phosphor-icons/react";
import { type ReactNode, useState } from "react";
import { Logo } from "../Logo";
import { HeroCopy, useSteps } from "./shared";

// Variant 3: why it costs less. The usual way is a service, an account and a
// bill for each part. With Pyo the same parts run together on one server you
// own. The picture moves between the two by itself until someone picks one.

const PARTS: { icon: Icon; color: string; name: string; usual: string; pyo: string }[] = [
  { icon: GitBranchIcon, color: "text-primary", name: "Deploys from Git", usual: "A hosting platform", pyo: "Every push goes live" },
  { icon: DatabaseIcon, color: "text-[var(--icon-pink)]", name: "Databases", usual: "A database service", pyo: "Postgres, MySQL, KV" },
  { icon: ShieldCheckIcon, color: "text-success", name: "Firewall", usual: "A security service", pyo: "On for every app" },
  { icon: CubeIcon, color: "text-[var(--series-3)]", name: "AI sandboxes", usual: "A sandbox service", pyo: "Start in under 50 ms" },
];

/** The usual way, then with Pyo. */
const STEPS = [3200, 4800] as const;

export function HeroStack() {
  const [pinned, setPinned] = useState(false);
  const [step, setStep] = useSteps(STEPS, !pinned);
  const pyo = step === 1;
  const pick = (i: number) => {
    setPinned(true);
    setStep(i);
  };

  return (
    <section>
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:pt-24">
        <HeroCopy />

        <div className="mx-auto mt-14 max-w-5xl animate-fade-up [animation-delay:120ms]">
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Compare"
              className="inline-flex rounded-full border border-frame-border bg-muted p-1"
            >
              {["The usual way", "With Pyo"].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={step === i}
                  onClick={() => pick(i)}
                  className={`h-8 rounded-full px-4 text-[13px] font-medium transition-colors duration-300 ${step === i ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Fixed height, so the page below never moves as it changes. */}
          <div className="mt-8 flex min-h-[392px] flex-col items-center sm:min-h-[300px] lg:min-h-[232px]">
            <div
              className={`w-full rounded-3xl border transition-[padding,border-color,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${pyo ? "border-primary/50 bg-muted p-3" : "border-transparent bg-transparent p-0"}`}
            >
              <Fold open={pyo}>
                <div className="flex items-center justify-between px-2 pb-3 pt-1">
                  <Logo markClassName="h-[18px] w-[18px]" />
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                    <HardDrivesIcon size={13} /> One server you own
                  </span>
                </div>
              </Fold>

              <ul
                className={`grid grid-cols-1 transition-[gap] duration-700 sm:grid-cols-2 lg:grid-cols-4 ${pyo ? "gap-2" : "gap-3"}`}
              >
                {PARTS.map(({ icon: PartIcon, color, name, usual, pyo: inPyo }) => (
                  <li
                    key={name}
                    className={`rounded-2xl border p-3.5 transition-colors duration-700 ${pyo ? "border-transparent bg-background/70 dark:bg-foreground/[0.03]" : "border-frame-border bg-muted"}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent ${color}`}>
                        <PartIcon size={16} />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block truncate text-[13.5px] font-medium">{name}</span>
                        <span className="relative block h-[18px] text-[12px] text-muted-foreground">
                          <Swap show={!pyo}>{usual}</Swap>
                          <Swap show={pyo}>{inPyo}</Swap>
                        </span>
                      </span>
                    </div>
                    <Fold open={!pyo}>
                      <div className="mt-3 flex items-center gap-1.5 border-t border-dashed border-border-strong pt-2.5 text-[12px] text-muted-foreground">
                        <ReceiptIcon size={13} className="text-[var(--series-3)]" />
                        Its own account and bill
                      </div>
                    </Fold>
                  </li>
                ))}
              </ul>

              <Fold open={pyo}>
                <ul className="flex flex-wrap gap-x-5 gap-y-1.5 px-2 pb-1 pt-3 text-[12.5px] text-muted-foreground">
                  {[
                    "One server bill",
                    "Runs on any Linux server",
                    "Standard Kubernetes underneath, so you can leave",
                  ].map((fact) => (
                    <li key={fact} className="inline-flex items-center gap-1.5">
                      <CheckIcon size={12} weight="bold" className="text-success" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </Fold>
            </div>

            <p
              className={`mt-5 text-center text-[13px] transition-colors duration-700 ${pyo ? "text-foreground" : "text-muted-foreground"}`}
            >
              {pyo
                ? "One place to run it all, and one bill to pay."
                : "Four services, four accounts, four bills."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Opens and closes to its own height, without measuring it. */
function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      aria-hidden={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/** One of two lines in the same place, crossfading. */
function Swap({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <span
      className={`absolute inset-0 truncate transition-opacity duration-500 ${show ? "opacity-100" : "opacity-0"}`}
      aria-hidden={!show}
    >
      {children}
    </span>
  );
}
