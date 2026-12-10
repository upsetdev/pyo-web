import { createFileRoute, Link } from "@tanstack/react-router";
import { Hero } from "~/components/Hero";
import { HeroFlow } from "~/components/hero/HeroFlow";
import { HeroTabs } from "~/components/hero/HeroTabs";
import { AskSection, TemplatesSection } from "~/components/features/FeatureVariants";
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
  validateSearch: (search: Record<string, unknown>): { hero?: number; tour?: number } => ({
    ...(search.hero == null ? {} : { hero: Number(search.hero) }),
    ...(search.tour == null ? {} : { tour: Number(search.tour) }),
  }),
  component: Home,
});

// Review only: the hero variants, picked with ?hero=1 or 4, and the dashboard
// tour's, with ?tour=1 to 4, for when it comes back. 0 is the current one.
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

const PICK =
  "h-8 whitespace-nowrap rounded-full px-3 text-[12px] font-medium leading-8 transition-colors";

function Home() {
  const { hero = 1, tour = 4 } = Route.useSearch();
  const walk = TOURS.find((v) => v.id === tour) ?? TOURS[0];
  const active = VARIANTS.find((v) => v.id === hero) ?? VARIANTS[0];
  return (
    <main>
      <active.Hero key={`hero-${active.id}`} />
      <StackLogos />
      <AskSection />
      <nav
        aria-label="Variants"
        className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-card-border bg-popover p-1 shadow-pop [scrollbar-width:none]"
      >
        <span className="pl-2 pr-1 text-[11px] text-muted-foreground max-sm:hidden">Hero</span>
        {VARIANTS.map((v) => (
          <Link
            key={v.id}
            to="/"
            search={{ hero: v.id, tour: walk.id }}
            className={`${PICK} ${v.id === active.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {v.id === 0 ? "Now" : v.id}
            {v.id === 0 ? null : <span className="max-sm:hidden"> · {v.name}</span>}
          </Link>
        ))}
      </nav>
      {/* "Everything you run, in one dashboard" is off the page for now.
          ?tour= still picks which one comes back. */}
      <TemplatesSection />
      {/* The home page keeps one space between its sections. */}
      <Install space="pt-24 sm:pt-32" />
    </main>
  );
}
