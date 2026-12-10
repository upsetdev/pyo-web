import { createFileRoute, Link } from "@tanstack/react-router";
import { Features } from "~/components/Features";
import { Hero } from "~/components/Hero";
import { HeroFlow } from "~/components/hero/HeroFlow";
import { HeroTabs } from "~/components/hero/HeroTabs";
import {
  AskSection,
  FeaturesAsk,
  FeaturesGroups,
  FeaturesSearch,
} from "~/components/features/FeatureVariants";
import { Install } from "~/components/Sections";
import { StackLogos } from "~/components/StackLogos";
import { Tour } from "~/components/Tour";
import { TourFlat, TourFour, TourScreens, TourSide } from "~/components/tour/TourVariants";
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
  validateSearch: (search: Record<string, unknown>): { hero?: number; tour?: number; features?: number } => ({
    ...(search.hero == null ? {} : { hero: Number(search.hero) }),
    ...(search.tour == null ? {} : { tour: Number(search.tour) }),
    ...(search.features == null ? {} : { features: Number(search.features) }),
  }),
  component: Home,
});

// Review only: the hero variants, picked with ?hero=1 or 4, the dashboard
// tour's, with ?tour=1 to 4, and the feature list's, with ?features=1, 2
// or 3. 0 is the current one.
const VARIANTS = [
  { id: 1, name: "Flow", Hero: HeroFlow },
  { id: 4, name: "Tabs", Hero: HeroTabs },
  { id: 0, name: "Current", Hero },
];
const TOURS = [
  { id: 1, name: "Screens", Tour: TourScreens },
  { id: 2, name: "Side", Tour: TourSide },
  { id: 3, name: "Four", Tour: TourFour },
  { id: 4, name: "Flat", Tour: TourFlat },
  { id: 0, name: "Current", Tour },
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
  const { hero = 1, tour = 4, features = 1 } = Route.useSearch();
  const walk = TOURS.find((v) => v.id === tour) ?? TOURS[0];
  const active = VARIANTS.find((v) => v.id === hero) ?? VARIANTS[0];
  const list = FEATURES.find((v) => v.id === features) ?? FEATURES[0];
  return (
    <main>
      <active.Hero key={`hero-${active.id}`} />
      <StackLogos />
      {list.id === 1 ? <AskSection /> : null}
      <nav
        aria-label="Variants"
        className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-card-border bg-popover p-1 shadow-pop [scrollbar-width:none]"
      >
        <span className="pl-2 pr-1 text-[11px] text-muted-foreground max-sm:hidden">Hero</span>
        {VARIANTS.map((v) => (
          <Link
            key={v.id}
            to="/"
            search={{ hero: v.id, tour: walk.id, features: list.id }}
            className={`${PICK} ${v.id === active.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {v.id === 0 ? "Now" : v.id}
            {v.id === 0 ? null : <span className="max-md:hidden"> · {v.name}</span>}
          </Link>
        ))}
        <span aria-hidden className="mx-1 h-5 w-px bg-border" />
        <span className="pr-1 text-[11px] text-muted-foreground max-sm:hidden">Tour</span>
        {TOURS.map((v) => (
          <Link
            key={v.id}
            to="/"
            search={{ hero: active.id, tour: v.id, features: list.id }}
            hash="screenshots"
            className={`${PICK} ${v.id === walk.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {v.id === 0 ? "Now" : v.id}
            {v.id === 0 ? null : <span className="max-md:hidden"> · {v.name}</span>}
          </Link>
        ))}
        <span aria-hidden className="mx-1 h-5 w-px bg-border" />
        <span className="pr-1 text-[11px] text-muted-foreground max-sm:hidden">Features</span>
        {FEATURES.map((v) => (
          <Link
            key={v.id}
            to="/"
            search={{ hero: active.id, tour: walk.id, features: v.id }}
            hash={v.id === 1 ? "ask" : "features"}
            className={`${PICK} ${v.id === list.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {v.id === 0 ? "Now" : v.id}
            {v.id === 0 ? null : <span className="max-md:hidden"> · {v.name}</span>}
          </Link>
        ))}
      </nav>
      <walk.Tour key={`tour-${walk.id}`} />
      <list.Features key={`features-${list.id}`} />
      <Install />
    </main>
  );
}
