import { CheckIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { AGENT_ICONS } from "./agentIcons";

// "Add Pyo to your agent", as in the dashboard: a pill that copies a prompt
// for a coding agent. Here there is no Pyo yet, so the prompt asks the agent
// to install it, and points it at pyo.dev/llms.txt for the steps.

const PROMPT = "Read https://pyo.dev/llms.txt and install Pyo on this machine for me.";

/** White, with dark type, so the agents' own colours read on any background. */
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
    // The tooltip drops in under the pill on hover or keyboard focus, clear of the
    // command above, and stays while it says what happened.
    <span className="group/pill relative inline-flex">
      <button
        type="button"
        onClick={() => void copy()}
        aria-label="Copy agent setup prompt"
        aria-describedby="agent-pill-tip"
        className="inline-flex h-8 items-center gap-2.5 rounded-full bg-white pl-3.5 pr-3 text-[12.5px] font-medium text-[#111] shadow-[0_2px_3px_-1px_rgb(0_0_0/0.25)] transition-transform active:scale-[0.98]"
      >
        Add Pyo to your agent
        <span className="flex items-center gap-1.5" aria-hidden>
          {AGENT_ICONS.map((icon) => (
            <svg key={icon.name} viewBox="0 0 24 24" width={13} height={13} fill={icon.hex}>
              <path d={icon.path} />
            </svg>
          ))}
        </span>
      </button>
      <span
        id="agent-pill-tip"
        role="status"
        className={`pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#111] px-2.5 py-1 text-[11px] font-medium text-white shadow-lg transition duration-150 ${
          state === "idle"
            ? "-translate-y-1 scale-95 opacity-0 group-hover/pill:translate-y-0 group-hover/pill:scale-100 group-hover/pill:opacity-100 group-has-[:focus-visible]/pill:translate-y-0 group-has-[:focus-visible]/pill:scale-100 group-has-[:focus-visible]/pill:opacity-100"
            : "translate-y-0 scale-100 opacity-100"
        }`}
      >
        {state === "copied" ? <CheckIcon size={10} weight="bold" className="-mt-px mr-1 inline" /> : null}
        {tip}
        <span aria-hidden className="absolute bottom-full left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rotate-45 rounded-[1.5px] bg-[#111]" />
      </span>
    </span>
  );
}
