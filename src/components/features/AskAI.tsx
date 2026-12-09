import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { AGENT_ICONS } from "../agentIcons";

// "Ask your AI about Pyo": the visitor says what they run, and the prompt goes
// to ChatGPT or Claude, or to the clipboard for any other assistant. The AI
// reads pyo.dev/llms.txt, which the build writes from the docs.

/** `about`: something the visitor looked for, which the AI checks first. */
export function prompt(stack: string, about?: string) {
  const what = stack.trim() ? stack.trim() : "my project";
  const asks = [
    ...(about?.trim() ? [`Whether Pyo can do this: ${about.trim()}.`] : []),
    `What Pyo can do for ${what}.`,
    "Which paid services it could replace for me.",
    "The steps to deploy my first app with it.",
  ];
  return `I'm looking at Pyo (https://pyo.dev), an open-source platform that deploys apps, databases and AI sandboxes on servers you own. Read https://pyo.dev/llms.txt and tell me:
${asks.map((a, i) => `${i + 1}. ${a}`).join("\n")}`;
}

const mark = (name: string) => AGENT_ICONS.find((i) => i.name === name)?.path ?? "";

const ASK = [
  { name: "ChatGPT", icon: mark("Codex"), url: (p: string) => `https://chatgpt.com/?q=${encodeURIComponent(p)}` },
  { name: "Claude", icon: mark("Claude"), url: (p: string) => `https://claude.ai/new?q=${encodeURIComponent(p)}` },
];

/** The field and the buttons. `compact` puts them on one line, without the prompt. */
export function AskAI({ compact = false, about }: { compact?: boolean; about?: string }) {
  const [stack, setStack] = useState("");
  const [copied, setCopied] = useState(false);
  const id = useId();
  const text = prompt(stack, about);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const field = (
    <input
      id={id}
      value={stack}
      onChange={(e) => setStack(e.target.value)}
      placeholder={compact ? "What do you run today?" : "For example: a Next.js app and Postgres on Vercel"}
      className="h-11 w-full min-w-0 rounded-full border border-input bg-field px-4 text-[14px] text-foreground shadow-field outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-input-hover focus:border-ring"
    />
  );

  const buttons = (
    <div className="flex flex-wrap gap-2">
      {ASK.map((a, i) => (
        <a
          key={a.name}
          href={a.url(text)}
          target="_blank"
          rel="noopener"
          className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[14px] font-medium transition-colors ${i === 0 ? "btn-emerge text-primary-foreground" : "border border-input bg-card text-foreground hover:border-input-hover hover:bg-accent"}`}
        >
          <svg viewBox="0 0 24 24" width={15} height={15} fill="currentColor" aria-hidden>
            <path d={a.icon} />
          </svg>
          Ask {a.name}
        </a>
      ))}
      {/* As "Copy prompt for your agent" in Indiwtf's settings: hovering or
          focusing it shows the prompt, so the page doesn't have to. */}
      <span className="group/copy relative inline-flex">
        <button
          type="button"
          onClick={() => void copy()}
          aria-describedby={`${id}-prompt`}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-input bg-card px-5 text-[14px] font-medium text-foreground transition-colors hover:border-input-hover hover:bg-accent"
        >
          {copied ? <CheckIcon size={15} weight="bold" className="text-success" /> : <CopyIcon size={15} />}
          <span aria-live="polite">{copied ? "Prompt copied" : "Copy prompt for your agent"}</span>
        </button>
        {/* The pt-2 gap is part of the hover area, so the pointer can move
            from the button into the tooltip to scroll it. */}
        <span className="invisible absolute left-0 top-full z-50 w-[28rem] max-w-[calc(100vw-5rem)] pt-2 opacity-0 transition-opacity duration-150 group-focus-within/copy:visible group-focus-within/copy:opacity-100 group-hover/copy:visible group-hover/copy:opacity-100 sm:left-auto sm:right-0">
          <span
            id={`${id}-prompt`}
            role="tooltip"
            className="block max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-card-border bg-card p-3 text-left font-mono text-[11.5px] leading-5 text-muted-foreground shadow-pop"
          >
            {text}
          </span>
        </span>
      </span>
    </div>
  );

  if (compact)
    return (
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label htmlFor={id} className="sr-only">
          What do you run today?
        </label>
        <div className="min-w-0 flex-1">{field}</div>
        {buttons}
      </div>
    );

  return (
    <div className="rounded-2xl border border-frame-border bg-muted p-5 sm:p-6">
      <label htmlFor={id} className="text-[14px] font-medium">
        What do you run today?
      </label>
      <div className="mt-2.5">{field}</div>
      <div className="mt-4">{buttons}</div>
    </div>
  );
}
