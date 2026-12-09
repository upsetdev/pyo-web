import { CheckIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { AGENT_ICONS } from "./agentIcons";

// As "Add Pyo to your agent" in the dashboard: a pill that copies a prompt
// for a coding agent. Here there is no Pyo yet, so the prompt asks the agent
// to install it, and points it at pyo.dev/llms.txt for the steps.

const PROMPT = "Read https://pyo.dev/llms.txt and install Pyo on this machine for me.";

/** A surface of the page: the label, then the agents' marks in the type's own colour, so they read in both themes. The tooltip says when it's copied. */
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
    <span className="group/pill relative flex w-full">
      <button
        type="button"
        onClick={() => void copy()}
        aria-label="Copy agent setup prompt"
        aria-describedby="agent-pill-tip"
        className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-frame-border bg-muted px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-accent"
      >
        Onboard your agent
        {/* The agents it suits, in the type's own colour: flat, after a hairline. */}
        <span className="ml-0.5 flex items-center gap-2 border-l border-border pl-3 text-muted-foreground" aria-hidden>
          {AGENT_ICONS.map((icon) => (
            <svg key={icon.name} viewBox="0 0 24 24" width={14} height={14} fill="currentColor">
              <path d={icon.path} />
            </svg>
          ))}
        </span>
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
