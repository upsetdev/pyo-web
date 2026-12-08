import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useState } from "react";

/** A shell command with a copy button. */
export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="flex max-w-full items-center gap-3 rounded-xl border border-border bg-card py-1.5 pl-4 pr-1.5">
      <code className="min-w-0 flex-1 overflow-x-auto text-left whitespace-nowrap font-mono text-[12.5px] text-foreground/90 [scrollbar-width:none]">
        <span aria-hidden className="select-none text-muted-foreground">
          ${" "}
        </span>
        {command}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy command"}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        {copied ? (
          <CheckIcon size={15} className="text-success" />
        ) : (
          <CopyIcon size={15} />
        )}
      </button>
    </div>
  );
}

/** A shell command as one pill, in the page's type colour. A click anywhere on it copies it. */
export function CommandPill({ command }: { command: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 1600);
  };
  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={`Copy the command: ${command}`}
      title={state === "failed" ? "Copying didn't work in this browser. Select the command instead." : undefined}
      className="inline-flex h-11 max-w-full items-center gap-3 rounded-full bg-foreground pl-5 pr-4 font-mono text-[14px] font-medium text-background transition-opacity hover:opacity-90 active:opacity-80"
    >
      <span className="min-w-0 truncate">
        <span aria-hidden className="select-none opacity-50">
          ${" "}
        </span>
        {command}
      </span>
      {state === "copied" ? (
        <CheckIcon size={16} weight="bold" className="shrink-0" />
      ) : (
        <CopyIcon size={16} className="shrink-0 opacity-60" />
      )}
    </button>
  );
}
