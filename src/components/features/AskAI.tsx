import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { type KeyboardEvent, useId, useState } from "react";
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

/** Stacks to start from, for visitors who'd rather click than type. */
const EXAMPLES = [
  "Next.js on Vercel",
  "Rails on Heroku",
  "Django on AWS",
  "WordPress on shared hosting",
];

/**
 * A chat box: the visitor says what they run, then sends the prompt to ChatGPT
 * or Claude, or copies it for any other agent. `compact` is the same on one
 * line, for a bar under a heading or an empty search.
 */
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
  /** Enter sends it to the first assistant, as the send key of a chat. */
  const send = (e: KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    window.open(ASK[0].url(text), "_blank", "noopener");
  };

  const asks = ASK.map((a, i) => (
    <a
      key={a.name}
      href={a.url(text)}
      target="_blank"
      rel="noopener"
      aria-label={`Ask ${a.name}`}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors ${i === 0 ? "btn-emerge text-primary-foreground" : "border border-input bg-card text-foreground hover:border-input-hover hover:bg-accent"}`}
    >
      <svg viewBox="0 0 24 24" width={14} height={14} fill="currentColor" aria-hidden>
        <path d={a.icon} />
      </svg>
      <span className={compact ? "max-sm:hidden" : ""}>{a.name}</span>
    </a>
  ));

  // As "Copy prompt for your agent" in Indiwtf's settings: hovering or
  // focusing it shows the prompt, so the page doesn't have to.
  const copyButton = (
    <span className="group/copy relative inline-flex">
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={compact ? "Copy prompt for your agent" : undefined}
        aria-describedby={`${id}-prompt`}
        className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground ${compact ? "w-9" : "px-3"}`}
      >
        {copied ? <CheckIcon size={14} weight="bold" className="text-success" /> : <CopyIcon size={14} />}
        {compact ? null : (
          <span aria-live="polite">
            {copied ? (
              "Prompt copied"
            ) : (
              <>
                Copy prompt<span className="max-sm:hidden"> for your agent</span>
              </>
            )}
          </span>
        )}
      </button>
      {/* The pt-2 gap is part of the hover area, so the pointer can move
          from the button into the tooltip to scroll it. */}
      <span
        className={`invisible absolute top-full z-50 w-[28rem] max-w-[calc(100vw-5rem)] pt-2 opacity-0 transition-opacity duration-150 group-focus-within/copy:visible group-focus-within/copy:opacity-100 group-hover/copy:visible group-hover/copy:opacity-100 ${compact ? "right-0" : "left-0"}`}
      >
        <span
          id={`${id}-prompt`}
          role="tooltip"
          className="block max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-card-border bg-card p-3 text-left font-mono text-[11.5px] leading-5 text-muted-foreground shadow-pop"
        >
          {compact ? (
            <span className="mb-1.5 block font-sans text-[12px] font-medium text-foreground">
              {copied ? "Prompt copied" : "Copy prompt for your agent"}
            </span>
          ) : null}
          {text}
        </span>
      </span>
    </span>
  );

  const field = (
    <input
      id={id}
      value={stack}
      onChange={(e) => setStack(e.target.value)}
      onKeyDown={send}
      placeholder="What do you run today?"
      autoComplete="off"
      className={`min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground ${compact ? "h-9 text-[14px]" : "h-14 w-full px-4 text-[16px]"}`}
    />
  );

  const box = "border border-input bg-field shadow-field transition-colors hover:border-input-hover focus-within:border-ring";

  if (compact)
    return (
      <div className={`flex items-center gap-1 rounded-full p-1 pl-4 ${box}`}>
        <label htmlFor={id} className="sr-only">
          What do you run today?
        </label>
        {field}
        {copyButton}
        {asks}
      </div>
    );

  return (
    <div>
      <div className={`rounded-2xl ${box}`}>
        <label htmlFor={id} className="sr-only">
          What do you run today?
        </label>
        {field}
        <div className="flex items-center justify-between gap-2 border-t border-divider p-2">
          {copyButton}
          <div className="flex gap-2">{asks}</div>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 px-1 text-[13px] text-muted-foreground">
        <span className="mr-1">Try:</span>
        {EXAMPLES.map((ex, i) => (
          <span key={ex} className="inline-flex items-center">
            <button
              type="button"
              onClick={() => setStack(ex)}
              className="rounded-md px-1 text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {ex}
            </button>
            {i < EXAMPLES.length - 1 ? <span aria-hidden>·</span> : null}
          </span>
        ))}
      </p>
    </div>
  );
}
