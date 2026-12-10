import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import data from "~/data/templates.json";
import { isOfficial, OfficialMark } from "../TemplateAuthor";
import { TemplateLogo } from "../TemplateLogo";

// The templates list, as the home page's templates: a search, the
// categories as chips, and a tile for each, linking to its own page.

const categoryLabel = (id: string) => data.categories.find((c) => c.id === id)?.label ?? id;

export function TemplateTiles() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");

  // The search alone, so each category can say how many it holds.
  const matching = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return data.templates.filter(
      (t) =>
        !ql ||
        t.name.toLowerCase().includes(ql) ||
        t.description.toLowerCase().includes(ql) ||
        t.id.includes(ql) ||
        categoryLabel(t.category).toLowerCase().includes(ql),
    );
  }, [q]);
  // Browsing everything, the featured ones first.
  const shown =
    cat !== "all"
      ? matching.filter((t) => t.category === cat)
      : q.trim()
        ? matching
        : [...matching.filter((t) => t.featured), ...matching.filter((t) => !t.featured)];
  const chips = [
    { id: "all", label: "All", n: matching.length },
    ...data.categories.map((c) => ({ id: c.id, label: c.label, n: matching.filter((t) => t.category === c.id).length })),
  ];

  return (
    <div>
      <label className="relative block max-w-xl">
        <span className="sr-only">Search templates</span>
        <MagnifyingGlassIcon size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search templates, like Postgres, n8n or Grafana"
          className="h-11 w-full rounded-full border border-input bg-field pl-10 pr-4 text-[14px] text-foreground shadow-field outline-none transition-colors placeholder:text-muted-foreground hover:border-input-hover focus:border-ring"
        />
      </label>

      <ul aria-label="Categories" className="mt-4 flex flex-wrap gap-2">
        {chips.map((c) => {
          const on = cat === c.id;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setCat(c.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors ${on ? "border-foreground bg-foreground text-background" : `border-frame-border text-foreground hover:bg-accent ${c.n ? "" : "opacity-45"}`}`}
              >
                {c.label}
                <span className={on ? "text-background/70" : "text-muted-foreground"}>{c.n}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {shown.length ? (
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((t) => (
            <li key={t.id}>
              <Link
                to="/templates/$id"
                params={{ id: t.id }}
                className="flex h-full flex-col gap-3 rounded-xl border border-frame-border bg-muted p-4 transition-colors hover:bg-accent"
              >
                <TemplateLogo template={t} />
                <span>
                  <span className="flex items-center gap-1 text-[14px] font-semibold">
                    <span className="truncate">{t.name}</span>
                    {isOfficial(t) ? <OfficialMark /> : null}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[12.5px] leading-relaxed text-muted-foreground">{t.description}</span>
                </span>
                <span className="mt-auto text-[12px] text-muted-foreground/80">{categoryLabel(t.category)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 flex flex-col items-center rounded-xl border border-frame-border bg-muted px-6 py-12 text-center">
          <p className="text-[14px] font-medium">{q ? <>No templates match “{q.trim()}”</> : "No templates here"}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">Try another search, or deploy any container image.</p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setCat("all");
            }}
            className="mt-4 h-8 rounded-full border border-input bg-card px-3.5 text-[12px] font-medium hover:bg-accent"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}
