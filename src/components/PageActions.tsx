import {
  ArrowSquareOutIcon,
  CaretDownIcon,
  CheckIcon,
  CopyIcon,
  CursorIcon,
  MarkdownLogoIcon,
  OpenAiLogoIcon,
  SparkleIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { site } from "~/config/site";
import { GithubIcon } from "./GithubIcon";

/** A small secondary button, as the dashboard's. */
const BUTTON =
  "inline-flex h-8 items-center gap-1.5 rounded-full border border-input bg-card px-3.5 text-[12px] font-medium text-foreground transition-colors hover:border-input-hover hover:bg-accent disabled:opacity-60";

/**
 * Text onto the clipboard, given as a promise so the page can still be
 * fetching it.
 *
 * Safari only lets a page write to the clipboard during the tap itself, so a
 * write that waits for the fetch first is refused there. Handing the
 * clipboard the promise keeps the write inside the tap. Browsers that don't
 * take a promise get the text once it's there, and a page that isn't on
 * HTTPS, where there is no clipboard API, copies through a hidden field.
 */
async function copyText(text: Promise<string>) {
  if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
    try {
      const blob = text.then((t) => new Blob([t], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      return;
    } catch (e) {
      // Not allowed is final. Anything else: this browser wants the text itself.
      if (e instanceof DOMException && e.name === "NotAllowedError") throw e;
    }
  }
  const value = await text;
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.append(field);
  field.select();
  const ok = document.execCommand("copy");
  field.remove();
  if (!ok) throw new Error("copy refused");
}

/** The page as Markdown, on the clipboard. */
function CopyMarkdown({ markdownUrl }: { markdownUrl: string }) {
  const [state, setState] = useState<"idle" | "copying" | "copied" | "failed">(
    "idle",
  );
  const copy = async () => {
    setState("copying");
    try {
      await copyText(
        fetch(markdownUrl).then((res) => {
          if (!res.ok) throw new Error(String(res.status));
          return res.text();
        }),
      );
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 1600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      disabled={state === "copying"}
      className={BUTTON}
    >
      {state === "copied" ? (
        <CheckIcon size={14} />
      ) : (
        <CopyIcon size={14} className="text-muted-foreground" />
      )}
      {state === "copied"
        ? "Copied Markdown"
        : state === "failed"
          ? "Couldn't copy"
          : "Copy Markdown"}
    </button>
  );
}

/** Links to read the page elsewhere: as Markdown, or with an AI assistant. */
function OpenMenu({
  markdownUrl,
  sourceUrl,
}: {
  markdownUrl: string;
  sourceUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const prompt = encodeURIComponent(
    `Read ${site.url}${markdownUrl}, I want to ask questions about it.`,
  );
  const items: [string, string, Icon | typeof GithubIcon][] = [
    ["View as Markdown", markdownUrl, MarkdownLogoIcon],
    ["Open in ChatGPT", `https://chatgpt.com/?hints=search&q=${prompt}`, OpenAiLogoIcon],
    ["Open in Claude", `https://claude.ai/new?q=${prompt}`, SparkleIcon],
    ["Open in Cursor", `https://cursor.com/link/prompt?text=${prompt}`, CursorIcon],
    ["View source on GitHub", sourceUrl, GithubIcon],
  ];

  return (
    <div ref={root} className="sm:relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className={BUTTON}
      >
        Open
        <CaretDownIcon
          size={12}
          className={`text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div
          role="menu"
          // On phones it hangs from the whole row, so it stays on the screen.
          className="absolute left-0 top-[calc(100%-1.25rem)] z-30 mt-1.5 w-60 animate-dropdown-in sm:top-full rounded-xl border border-card-border bg-canvas p-1 shadow-pop"
        >
          {items.map(([label, href, ItemIcon]) => (
            <a
              key={label}
              role="menuitem"
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-foreground no-underline transition-colors hover:bg-accent"
            >
              <ItemIcon size={15} className="shrink-0 text-muted-foreground" />
              <span className="flex-1">{label}</span>
              <ArrowSquareOutIcon
                size={12}
                className="shrink-0 text-muted-foreground/70"
              />
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function PageActions(props: {
  markdownUrl: string;
  sourceUrl: string;
}) {
  return (
    <div className="relative mb-2 flex flex-wrap items-center gap-2 border-b border-divider pb-6">
      <CopyMarkdown markdownUrl={props.markdownUrl} />
      <OpenMenu {...props} />
    </div>
  );
}
