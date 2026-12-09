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
      <button
        type="button"
        onClick={() => void copy()}
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        {copied ? <CheckIcon size={15} className="text-success" /> : <CopyIcon size={15} />}
        {copied ? "Copied" : "Copy prompt"}
      </button>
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
      <p className="mt-4 text-[12px] font-medium text-muted-foreground">The prompt</p>
      <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-foreground/[0.04] p-4 font-mono text-[12.5px] leading-relaxed text-foreground/85">
        {text}
      </pre>
      <div className="mt-5">{buttons}</div>
    </div>
  );
}
