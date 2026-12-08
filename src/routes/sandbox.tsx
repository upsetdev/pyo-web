import {
  BrainIcon,
  BrowserIcon,
  CodeIcon,
  CubeTransparentIcon,
  DatabaseIcon,
  EyeIcon,
  GlobeSimpleIcon,
  HardDrivesIcon,
  LightningIcon,
  PauseIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  SquaresFourIcon,
  TestTubeIcon,
  TreeStructureIcon,
  type Icon,
} from "@phosphor-icons/react";
import { createFileRoute } from "@tanstack/react-router";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { ButtonLink, RouteButton } from "~/components/Button";
import { CopyCommand } from "~/components/CopyCommand";
import { IconTile, iconColor } from "~/components/Features";
import { Install } from "~/components/Sections";
import { SandboxLife } from "~/components/PageDiagrams";
import { PageSky } from "~/components/PageSky";
import { seo } from "~/lib/seo";

export const Route = createFileRoute("/sandbox")({
  head: () =>
    seo({
      path: "/sandbox",
      title: "Pyo Sandbox: isolated sandboxes for AI agents on your own infrastructure | Pyo",
      description:
        "Isolated microVMs for AI agents, code interpreters, previews and CI, made on demand through an API. Open source, on your own infrastructure.",
      card: {
        badge: "Sandbox",
        title: "Isolated sandboxes for AI agents",
        description:
          "For code interpreters, coding agents, previews and CI, on your own infrastructure.",
      },
    }),
  component: SandboxPage,
});

const EXAMPLE = `import { Sandbox } from "@pyodev/sandbox";

const sbx = await Sandbox.create({ template: "node-22", ttl: "1h" });
const out = await sbx.exec("node -v");
await sbx.files.write("/app/index.js", "console.log('hi')");
const url = await sbx.ports.open(3000);`;

const MCP = "claude mcp add --transport http pyo https://your-pyo/api/mcp";

const USES: [Icon, string, string][] = [
  [CodeIcon, "Code interpreter", "Run the code a model writes."],
  [BrainIcon, "Coding agents", "Give an agent its own machine to build and test in."],
  [EyeIcon, "Live previews", "Share what an agent builds as a live URL."],
  [BrowserIcon, "Browser and computer use", "Run a browser for an agent to drive."],
  [TestTubeIcon, "Evals", "Test agents and models in many sandboxes at once."],
  [ShieldCheckIcon, "Untrusted code in CI", "Run pull requests and user code away from your servers."],
];

const RUNS: [Icon, string, string][] = [
  [
    CubeTransparentIcon,
    "A microVM for each sandbox",
    "A Firecracker microVM, or gVisor on servers without KVM.",
  ],
  [
    HardDrivesIcon,
    "Dedicated sandbox servers",
    "Sandboxes run on their own servers, apart from your services.",
  ],
  [
    LightningIcon,
    "Starts from a template",
    "A sandbox starts from a template in under 50 ms.",
  ],
  [
    ShieldCheckIcon,
    "A safe network",
    "Internet is on. Your own network and cloud metadata are always blocked.",
  ],
  [
    GlobeSimpleIcon,
    "Ports become URLs",
    "Open a port and get a live HTTPS URL, public or private.",
  ],
  [
    PauseIcon,
    "Pause and resume",
    "A paused sandbox keeps its memory and files.",
  ],
];

const STATS: [string, string][] = [
  ["< 50 ms", "to start from a template"],
  ["~7 MB", "of memory per idle sandbox"],
];

const WHY: [Icon, string, string, boolean][] = [
  [
    TreeStructureIcon,
    "On your own infrastructure",
    "Code and data stay on your servers.",
    false,
  ],
  [
    SquaresFourIcon,
    "One bill and one dashboard",
    "Services, databases and sandboxes in one place.",
    false,
  ],
  [
    RocketLaunchIcon,
    "Promote to a service",
    "Deploy what an agent built as a Pyo service.",
    true,
  ],
  [
    DatabaseIcon,
    "Scoped database access",
    "Give a sandbox read-only access to one of your databases.",
    true,
  ],
];

function SandboxPage() {
  return (
    <main>
      <PageSky className="max-w-3xl" center>
        <span className="badge">Pyo Sandbox</span>
        <h1 className="mt-6 text-balance text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[52px]">
          Isolated sandboxes for AI agents
        </h1>
        {/* The title is the answer, and this line is the problem it answers, as on the home page. */}
        <p className="mt-4 max-w-2xl text-balance text-[16px] leading-relaxed text-muted-foreground sm:text-[18px]">
          Stop paying extra for hosted sandboxes.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/docs/sandbox">Read the docs</ButtonLink>
          <RouteButton to="/" hash="install" variant="secondary">
            Deploy now
          </RouteButton>
        </div>
      </PageSky>

      <section className="mx-auto max-w-3xl px-5 pt-10 sm:pt-14">
        <SandboxLife />
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-16 sm:pt-20 grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div className="min-w-0">
          <h2 className="text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
            A few lines of code
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Create a sandbox, run commands and open a port with the
            TypeScript SDK.
          </p>
          <div className="mt-6">
            <CopyCommand command="npm install @pyodev/sandbox" />
          </div>
          <p className="mt-8 text-[15px] leading-relaxed text-muted-foreground">
            Or connect your AI assistant through Pyo's MCP server.
          </p>
          <div className="mt-4">
            <CopyCommand command={MCP} />
          </div>
        </div>
        <div className="min-w-0 self-start">
          <DynamicCodeBlock
            lang="ts"
            code={EXAMPLE}
            codeblock={{ title: "agent.ts", className: "my-0 border-frame-border" }}
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <h2 className="max-w-2xl text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
          What you can run
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">
          One sandbox for each session or job.
        </p>
        <div className="mt-10">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {USES.map(([ItemIcon, title, body], i) => (
              <li key={title} className="rounded-xl border border-frame-border bg-muted p-5">
                <IconTile icon={ItemIcon} color={iconColor(i)} />
                <h3 className="mt-3 text-[15px] font-semibold">{title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-24 sm:pt-32 grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div className="min-w-0">
          <h2 className="text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
            How it runs
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Each sandbox is its own machine, on servers you own.
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-3">
            {STATS.map(([value, label]) => (
              <div key={label} className="rounded-xl border border-frame-border bg-muted p-4">
                <dt className="sr-only">{label}</dt>
                <dd className="text-[26px] font-semibold leading-none tracking-[-0.02em]">
                  {value}
                </dd>
                <dd className="mt-2 text-[13px] leading-snug text-muted-foreground">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="list-rows overflow-hidden rounded-xl border border-frame-border bg-muted">
          {RUNS.map(([ItemIcon, title, body], i) => (
            <li key={title} className="flex gap-4 p-5">
              <IconTile icon={ItemIcon} color={iconColor(i)} />
              <div>
                <h3 className="text-[15px] font-semibold">{title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <h2 className="max-w-2xl text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
          Why Pyo
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">
          Sandboxes on the same Pyo as your services and databases.
        </p>
        <div className="mt-10">
          <ul className="grid gap-3 sm:grid-cols-2">
            {WHY.map(([ItemIcon, title, body, later], i) => (
              <li key={title} className="rounded-xl border border-frame-border bg-muted p-5">
                <div className="flex items-center justify-between gap-3">
                  <IconTile icon={ItemIcon} color={iconColor(i + 2)} />
                  {later ? (
                    <span className="badge">Coming later</span>
                  ) : null}
                </div>
                <h3 className="mt-3 text-[15px] font-semibold">{title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Install />
    </main>
  );
}
