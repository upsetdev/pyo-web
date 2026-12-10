// Review only: switches a templates page between its new design ("After",
// the default) and the one before it, with ?look=before.

export type Look = "after" | "before";

export const lookOf = (search: Record<string, unknown>): { look?: "before" } =>
  search.look === "before" ? { look: "before" } : {};

export function LookSwitch({ look }: { look: Look }) {
  const pill = (on: boolean) =>
    `h-8 rounded-full px-3.5 text-[12px] font-medium leading-8 transition-colors ${on ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`;
  return (
    <nav
      aria-label="Design"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full border border-card-border bg-popover p-1 shadow-pop"
    >
      <a href="?" className={pill(look === "after")}>
        After
      </a>
      <a href="?look=before" className={pill(look === "before")}>
        Before
      </a>
    </nav>
  );
}
