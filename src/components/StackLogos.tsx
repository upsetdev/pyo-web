import { BUILDS, RUNS, type StackLogo } from "~/data/stack-logos";

// "Works with your stack": two rows of logos under the hero, drifting in
// opposite directions. Each row is its list twice, moved by half its width,
// so it loops without a seam. Hovering stops it. With reduced motion the rows
// stand still and wrap.

export function StackLogos() {
  return (
    <section aria-labelledby="stack-title" className="pt-24 sm:pt-32">
      <h2
        id="stack-title"
        className="px-5 text-center text-[13px] font-medium text-muted-foreground"
      >
        Works with your stack
      </h2>
      <div className="mx-auto mt-6 max-w-6xl space-y-3">
        <Row logos={BUILDS} label="Languages and frameworks Pyo builds with no setup" />
        <Row logos={RUNS} label="Tools and services Pyo works with" reverse />
      </div>
    </section>
  );
}

function Row({ logos, label, reverse = false }: { logos: StackLogo[]; label: string; reverse?: boolean }) {
  return (
    <div className="stack-row group overflow-hidden">
      <div className={`stack-track flex w-max ${reverse ? "stack-reverse" : ""}`}>
        <List logos={logos} label={label} />
        <List logos={logos} hidden />
      </div>
    </div>
  );
}

function List({ logos, label, hidden = false }: { logos: StackLogo[]; label?: string; hidden?: boolean }) {
  return (
    <ul aria-label={label} aria-hidden={hidden || undefined} className={`flex shrink-0 ${hidden ? "stack-copy" : ""}`}>
      {logos.map((logo) => (
        <li
          key={logo.name}
          className="flex h-11 shrink-0 items-center gap-2.5 px-5 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden>
            <path d={logo.path} />
          </svg>
          {logo.name}
        </li>
      ))}
    </ul>
  );
}
