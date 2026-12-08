import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { AGENT_ICONS } from "./agentIcons";

// "Add Pyo to your agent", as in the dashboard: a pill that copies a prompt
// for a coding agent. Here there is no Pyo yet, so the prompt asks the agent
// to install it, and points it at pyo.dev/llms.txt for the steps.

const PROMPT = "Read https://pyo.dev/llms.txt and install Pyo on this machine for me.";

/** A surface of the page. Each agent's mark sits on a white dot, so its own colour reads in both themes. */
export function AgentPill() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROMPT);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2400);
  };
  const tip =
    state === "copied"
      ? "Copied. Paste it into your agent."
      : state === "failed"
        ? "Copying didn't work in this browser."
        : "Copy a setup prompt for your AI agent";
  return (
    // The tooltip drops in under the pill on hover or keyboard focus, and stays
    // while it says what happened.
    <span className="group/pill relative inline-flex">
      <button
        type="button"
        onClick={() => void copy()}
        aria-label="Copy agent setup prompt"
        aria-describedby="agent-pill-tip"
        className="inline-flex h-11 items-center gap-3 rounded-full border border-frame-border bg-muted pl-3 pr-4 text-[14px] font-medium text-foreground transition-colors hover:bg-accent"
      >
        <span className="flex items-center -space-x-1.5" aria-hidden>
          {AGENT_ICONS.map((icon) => (
            <span key={icon.name} className="flex size-5 items-center justify-center rounded-full bg-white ring-1 ring-black/10">
              <svg viewBox="0 0 24 24" width={11} height={11} fill={icon.hex}>
                <path d={icon.path} />
              </svg>
            </span>
          ))}
        </span>
        Add Pyo to your agent
        {state === "copied" ? (
          <CheckIcon size={16} weight="bold" className="text-muted-foreground" />
        ) : (
          <CopyIcon size={16} className="text-muted-foreground" />
        )}
      </button>
      <span
        id="agent-pill-tip"
        role="status"
        className={`pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1 text-[11px] font-medium text-background shadow-lg transition duration-150 ${
          state === "idle"
            ? "-translate-y-1 scale-95 opacity-0 group-hover/pill:translate-y-0 group-hover/pill:scale-100 group-hover/pill:opacity-100 group-has-[:focus-visible]/pill:translate-y-0 group-has-[:focus-visible]/pill:scale-100 group-has-[:focus-visible]/pill:opacity-100"
            : "translate-y-0 scale-100 opacity-100"
        }`}
      >
        {state === "copied" ? <CheckIcon size={10} weight="bold" className="-mt-px mr-1 inline" /> : null}
        {tip}
        <span aria-hidden className="absolute bottom-full left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rotate-45 rounded-[1.5px] bg-foreground" />
      </span>
    </span>
  );
}
