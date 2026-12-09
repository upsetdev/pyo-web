import { createFileRoute, Link } from "@tanstack/react-router";
import { Features } from "~/components/Features";
import { Hero } from "~/components/Hero";
import { HeroDemo } from "~/components/hero/HeroDemo";
import { HeroFlow } from "~/components/hero/HeroFlow";
import { HeroStack } from "~/components/hero/HeroStack";
import { HeroTabs } from "~/components/hero/HeroTabs";
import { Install } from "~/components/Sections";
import { Tour } from "~/components/Tour";
import { site } from "~/config/site";
import { seo } from "~/lib/seo";

/** Tells search engines what Pyo is. Only facts: no ratings or review counts. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: site.name,
  description: site.description,
  url: `${site.url}/`,
  image: `${site.url}/og.png`,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Linux",
  license: site.license,
  codeRepository: site.github,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export const Route = createFileRoute("/")({
  head: () => ({
    ...seo({
      path: "/",
      title: site.title,
      description: site.description,
      card: {
        title: "Agentic infra on hardware you control",
        description: "Stop paying premiums for cloud platforms.",
      },
    }),
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(STRUCTURED_DATA) },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { hero?: number } =>
    search.hero == null ? {} : { hero: Number(search.hero) },
  component: Home,
});

// Review only: the hero variants, picked with ?hero=1 to 4.
const VARIANTS = [
  { id: 1, name: "Flow", Hero: HeroFlow },
  { id: 2, name: "Demo", Hero: HeroDemo },
  { id: 3, name: "One server", Hero: HeroStack },
  { id: 4, name: "Tabs", Hero: HeroTabs },
  { id: 0, name: "Current", Hero },
];

function Home() {
  const { hero = 1 } = Route.useSearch();
  const active = VARIANTS.find((v) => v.id === hero) ?? VARIANTS[0];
  return (
    <main>
      <active.Hero key={active.id} />
      <nav
        aria-label="Hero variants"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full border border-card-border bg-popover p-1 shadow-pop"
      >
        {VARIANTS.map((v) => (
          <Link
            key={v.id}
            to="/"
            search={{ hero: v.id }}
            className={`h-8 whitespace-nowrap rounded-full px-3 text-[12px] font-medium leading-8 transition-colors ${v.id === active.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {v.id === 0 ? v.name : v.id}
            {v.id === 0 ? null : <span className="max-sm:hidden"> · {v.name}</span>}
          </Link>
        ))}
      </nav>
      <Tour />
      <Features />
      <Install />
    </main>
  );
}
