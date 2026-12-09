import { createFileRoute, Link } from "@tanstack/react-router";
import { Features } from "~/components/Features";
import { Hero } from "~/components/Hero";
import { HeroFlow } from "~/components/hero/HeroFlow";
import { HeroTabs } from "~/components/hero/HeroTabs";
import {
  FeaturesAsk,
  FeaturesGroups,
  FeaturesSearch,
} from "~/components/features/FeatureVariants";
import { Install } from "~/components/Sections";
import { StackLogos } from "~/components/StackLogos";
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
  validateSearch: (search: Record<string, unknown>): { hero?: number; features?: number } => ({
    ...(search.hero == null ? {} : { hero: Number(search.hero) }),
    ...(search.features == null ? {} : { features: Number(search.features) }),
  }),
  component: Home,
});

// Review only: the hero variants, picked with ?hero=1 or 4, and the feature
// list's, with ?features=1, 2 or 3. 0 is the current one.
const VARIANTS = [
  { id: 1, name: "Flow", Hero: HeroFlow },
  { id: 4, name: "Tabs", Hero: HeroTabs },
  { id: 0, name: "Current", Hero },
];
const FEATURES = [
  { id: 1, name: "Ask", Features: FeaturesAsk },
  { id: 2, name: "Search", Features: FeaturesSearch },
  { id: 3, name: "Groups", Features: FeaturesGroups },
  { id: 0, name: "Current", Features },
];

const PICK =
  "h-8 whitespace-nowrap rounded-full px-3 text-[12px] font-medium leading-8 transition-colors";

function Home() {
  const { hero = 1, features = 1 } = Route.useSearch();
  const active = VARIANTS.find((v) => v.id === hero) ?? VARIANTS[0];
  const list = FEATURES.find((v) => v.id === features) ?? FEATURES[0];
  return (
    <main>
      <active.Hero key={active.id} />
      <StackLogos />
      <nav
        aria-label="Variants"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-card-border bg-popover p-1 shadow-pop"
      >
        <span className="pl-2 pr-1 text-[11px] text-muted-foreground max-sm:hidden">Hero</span>
        {VARIANTS.map((v) => (
          <Link
            key={v.id}
            to="/"
            search={{ hero: v.id, features: list.id }}
            className={`${PICK} ${v.id === active.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {v.id === 0 ? "Now" : v.id}
            {v.id === 0 ? null : <span className="max-sm:hidden"> · {v.name}</span>}
          </Link>
        ))}
        <span aria-hidden className="mx-1 h-5 w-px bg-border" />
        <span className="pr-1 text-[11px] text-muted-foreground max-sm:hidden">Features</span>
        {FEATURES.map((v) => (
          <Link
            key={v.id}
            to="/"
            search={{ hero: active.id, features: v.id }}
            hash="features"
            className={`${PICK} ${v.id === list.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {v.id === 0 ? "Now" : v.id}
            {v.id === 0 ? null : <span className="max-sm:hidden"> · {v.name}</span>}
          </Link>
        ))}
      </nav>
      <Tour />
      <list.Features key={list.id} />
      <Install />
    </main>
  );
}
