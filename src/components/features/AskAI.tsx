import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { type KeyboardEvent, useEffect, useId, useState } from "react";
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

/** What the empty box types out, one after another. */
const EXAMPLES = [
  "Next.js on Vercel",
  "Laravel and MySQL",
  "Rails on Heroku",
  "Django and Postgres on AWS",
  "A WordPress site",
  "FastAPI on Render",
];

/**
 * The placeholder, typed out a letter at a time, held, then erased for the
 * next. It stops once there's text in the box. With reduced motion it is
 * the first example, still.
 */
function useTyped(run: boolean) {
  const [text, setText] = useState(EXAMPLES[0]);
  useEffect(() => {
    if (!run || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let item = 0;
    let shown = EXAMPLES[0].length;
    let erasing = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = EXAMPLES[item];
      if (!erasing && shown === word.length) {
        erasing = true;
        timer = setTimeout(tick, 1800);
        return;
      }
      if (erasing && shown === 0) {
        erasing = false;
        item = (item + 1) % EXAMPLES.length;
        timer = setTimeout(tick, 300);
        return;
      }
      shown += erasing ? -1 : 1;
      setText(EXAMPLES[item].slice(0, shown));
      timer = setTimeout(tick, erasing ? 28 : 65);
    };
    timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, [run]);
  return text;
}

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
  const typed = useTyped(!compact && !stack);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  /** Enter sends it to the first assistant, as the send key of a chat. Shift+Enter is a new line. */
  const send = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey) return;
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

  const field = compact ? (
    <input
      id={id}
      value={stack}
      onChange={(e) => setStack(e.target.value)}
      onKeyDown={send}
      placeholder="What do you run today?"
      autoComplete="off"
      className="h-9 min-w-0 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground"
    />
  ) : (
    <textarea
      id={id}
      value={stack}
      onChange={(e) => setStack(e.target.value)}
      onKeyDown={send}
      placeholder={typed}
      rows={3}
      className="block w-full resize-none bg-transparent px-4 pt-4 text-[16px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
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
    </div>
  );
}
