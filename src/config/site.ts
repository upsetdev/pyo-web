// Everything brand-specific lives here; the rest of the site reads from it.

export const site = {
  name: "Pyo",
  /** The home page's heading, and that Pyo is open source. Under 60 characters, so search results show all of it. */
  title: "Pyo: Open-source agentic infra on hardware you control",
  /** What Pyo is, with no other product named. Under 160 characters, so search results show all of it. */
  description:
    "An open-source, self-hosted PaaS. Deploy apps, databases and sandboxes on your own servers, from the dashboard, the CLI or your AI agent.",
  /** Renders each page's social card (see lib/seo.ts). */
  ogImageUrl: "https://og.upset.dev/image",
  url: "https://pyo.dev",
  github: "https://github.com/upsetdev/pyo",
  /** Pyo in a browser tab, with nothing to install. */
  tryUrl: "https://try.pyo.dev",
  /** The dashboard with made-up data and no sign-in. */
  demoUrl: "https://demo.pyo.dev",
  x: "https://x.com/pyo_dev",
  xHandle: "@pyo_dev",
  docsRepo: "https://github.com/upsetdev/pyo-docs",
  license: "https://github.com/upsetdev/pyo/blob/main/LICENSE",
  setupCommand: "curl -fsSL https://pyo.dev/install.sh | bash",
  /** Pyo Cloud's address, for the docs' examples (see PyoAddress). */
  cloudUrl: "https://cloud.pyo.dev",
  /** Pyo Cloud takes sign-ups. Off: the pricing and deploy pages say "Coming soon". */
  cloudLive: false as boolean,
} as const;
