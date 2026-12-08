import { MonitorIcon, MoonIcon, MoonStarsIcon, SunIcon, type Icon } from "@phosphor-icons/react";
import { useTheme } from "./ThemeProvider";
import { useEffect, useState } from "react";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // The resolved theme is unknown during SSR; render the dark variant until
  // mounted so server and client markup match.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isLight = mounted && resolvedTheme === "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label="Toggle theme"
      title="Toggle theme"
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-accent hover:text-foreground ${className}`}
    >
      {isLight ? <MoonIcon size={15} /> : <SunIcon size={15} />}
    </button>
  );
}

const CHOICES: ["system" | "light" | "dark", string, Icon][] = [
  ["system", "Same as this device", MonitorIcon],
  ["light", "Light", SunIcon],
  ["dark", "Dark", MoonStarsIcon],
];

/**
 * The theme as three choices in one pill: the device's own, light and dark.
 * The chosen one is marked. Which one that is isn't known until the page
 * has loaded in the browser, so none is marked before.
 */
export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex items-center rounded-full border border-border px-1.5 py-0.5">
      {CHOICES.map(([value, label, ChoiceIcon]) => {
        const chosen = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={chosen}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            // The chosen one is filled in and brighter. Nothing else marks it.
            className={`inline-flex h-8 w-9 items-center justify-center rounded-full transition-colors ${
              chosen ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ChoiceIcon size={17} weight={chosen ? "fill" : "regular"} />
          </button>
        );
      })}
    </div>
  );
}
