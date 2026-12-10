import { createFileRoute } from "@tanstack/react-router";
import { HeroFlow } from "~/components/hero/HeroFlow";
import { CursorDemo } from "~/components/hero/HeroTabs";
import { AskSection, TemplatesSection } from "~/components/features/FeatureVariants";
import { Install } from "~/components/Sections";
import { StackLogos } from "~/components/StackLogos";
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
  component: Home,
});

function Home() {
  return (
    <main>
      <HeroFlow />
      <StackLogos />
      <CursorDemo />
      <AskSection />
      <TemplatesSection />
      {/* The home page keeps one space between its sections. */}
      <Install space="pt-24 sm:pt-32" />
    </main>
  );
}
