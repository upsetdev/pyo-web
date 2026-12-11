import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  ArrowSquareInIcon,
  ArrowsClockwiseIcon,
  ArrowsOutIcon,
  BellIcon,
  BrainIcon,
  ChartBarIcon,
  ChartLineUpIcon,
  CertificateIcon,
  ClockCounterClockwiseIcon,
  CloudArrowUpIcon,
  CloudCheckIcon,
  CodeIcon,
  CpuIcon,
  CubeIcon,
  CubeTransparentIcon,
  DatabaseIcon,
  DownloadSimpleIcon,
  FileTextIcon,
  FingerprintIcon,
  GaugeIcon,
  GearSixIcon,
  GitBranchIcon,
  GitPullRequestIcon,
  GlobeSimpleIcon,
  HammerIcon,
  HardDrivesIcon,
  HeartbeatIcon,
  HouseLineIcon,
  KeyIcon,
  LightningIcon,
  ListMagnifyingGlassIcon,
  LockKeyIcon,
  MapPinIcon,
  MagicWandIcon,
  NetworkIcon,
  PackageIcon,
  PlugsConnectedIcon,
  RocketLaunchIcon,
  ShareNetworkIcon,
  ShieldCheckIcon,
  ShieldWarningIcon,
  SlidersHorizontalIcon,
  StackIcon,
  TerminalIcon,
  TerminalWindowIcon,
  TimerIcon,
  UsersThreeIcon,
  WebhooksLogoIcon,
  WrenchIcon,
  type Icon,
} from "@phosphor-icons/react";
import data from "~/data/templates.json";
import { RouteButton } from "./Button";
import { TemplateLogo } from "./TemplateLogo";

const { templates } = data;

/** Cycled through the feature icons, each readable in both themes. */
const ICON_COLORS = [
  "text-primary",
  "text-[var(--icon-pink)]",
  "text-[var(--series-3)]",
  "text-[var(--icon-yellow)]",
  "text-success",
];

export const iconColor = (index: number) =>
  ICON_COLORS[index % ICON_COLORS.length];

/**
 * An icon in its tile, as in the dashboard's rows: a fill, no edge. `color`
 * for a feature's icon (iconColor), else the muted text colour.
 */
export function IconTile({ icon: ItemIcon, color = "text-muted-foreground" }: { icon: Icon; color?: string }) {
  return (
    <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent ${color}`}>
      <ItemIcon size={16} />
    </span>
  );
}

/** An icon, a name, and the site page that tells more, if any. */
type Feature = [Icon, string, ("/sandbox" | "/db")?];
export type Group = {
  /** Its anchor on the page. */
  id: string;
  title: string;
  body: string;
  /** The first four also show in the header's menu. */
  items: Feature[];
};

// Everything here is checked against the code in the pyo repo. Keep it that
// way: leave out features until they're built.
export const GROUPS: Group[] = [
  {
    id: "deploy",
    title: "Deploy",
    body: "From your code to a running service, however you like to work.",
    items: [
      [RocketLaunchIcon, "Deploy anything"],
      [MagicWandIcon, "Zero-config builds"],
      [GitBranchIcon, "Deploy on every push"],
      [ArrowCounterClockwiseIcon, "One-click rollback"],
      [GitPullRequestIcon, "Preview environments"],
      [LightningIcon, "Zero-downtime deploys"],
      [ArrowSquareInIcon, "Import from another platform"],
      [TimerIcon, "Cron jobs"],
      [HammerIcon, "Build machines"],
    ],
  },
  {
    id: "databases",
    title: "Databases",
    body: "Postgres, MySQL and KV, run for you on your own infrastructure.",
    items: [
      [DatabaseIcon, "Postgres", "/db"],
      [DatabaseIcon, "MySQL", "/db"],
      [LightningIcon, "Redis-compatible KV", "/db"],
      [StackIcon, "Automatic failover"],
      [ClockCounterClockwiseIcon, "Point-in-time recovery"],
      [ArrowsOutIcon, "Read replicas"],
      [PlugsConnectedIcon, "Connect in one click"],
      [DownloadSimpleIcon, "Import your data"],
      [LockKeyIcon, "Deletion protection"],
    ],
  },
  {
    id: "scale",
    title: "Scale",
    body: "Start with one machine and grow into a cluster.",
    items: [
      [ArrowsOutIcon, "Autoscaling"],
      [HardDrivesIcon, "Multi-server clusters"],
      [StackIcon, "Multiple clusters"],
      [MapPinIcon, "Service placement"],
      [CpuIcon, "Resource limits"],
      [HeartbeatIcon, "Self-healing"],
      [DatabaseIcon, "Persistent volumes"],
      [WrenchIcon, "Server maintenance"],
      [GearSixIcon, "Background workers"],
    ],
  },
  {
    id: "networking",
    title: "Networking",
    body: "Domains, certificates and private traffic, handled for you.",
    items: [
      [GlobeSimpleIcon, "Custom domains"],
      [CertificateIcon, "Automatic HTTPS"],
      [LightningIcon, "Free domains"],
      [CloudCheckIcon, "Cloudflare Tunnel"],
      [KeyIcon, "Your own certificates"],
      [ShareNetworkIcon, "Tailscale for every cluster"],
      [HouseLineIcon, "Private network HTTPS"],
      [PlugsConnectedIcon, "TCP and UDP ports"],
      [ArrowsClockwiseIcon, "PROXY protocol"],
    ],
  },
  {
    id: "observability",
    title: "Observability",
    body: "See what's happening, without adding another tool.",
    items: [
      [ChartBarIcon, "Analytics"],
      [FingerprintIcon, "Privacy by default"],
      [ListMagnifyingGlassIcon, "Logs"],
      [FileTextIcon, "Live logs"],
      [ChartLineUpIcon, "Server monitoring"],
      [TerminalWindowIcon, "Web terminal"],
      [ClockCounterClockwiseIcon, "Audit log"],
      [BellIcon, "Alerts"],
      [PlugsConnectedIcon, "Connection analytics"],
    ],
  },
  {
    id: "firewall",
    title: "Firewall",
    body: "Decide who reaches your services.",
    items: [
      [ShieldCheckIcon, "Access rules"],
      [GlobeSimpleIcon, "Public traffic switch"],
      [GaugeIcon, "Rate limits"],
      [ShieldWarningIcon, "Web application firewall"],
      [SlidersHorizontalIcon, "Log only or block"],
      [KeyIcon, "A proxy without keys"],
      [NetworkIcon, "Isolated project networks"],
      [LockKeyIcon, "Private services"],
    ],
  },
  {
    id: "security",
    title: "Security and backups",
    body: "Your data stays on your servers, protected.",
    items: [
      [LockKeyIcon, "Encrypted secrets"],
      [KeyIcon, "OpenBao and Vault"],
      [ShieldCheckIcon, "Least-privilege agent"],
      [CloudArrowUpIcon, "Volume backups"],
      [DatabaseIcon, "Database backups"],
      [ClockCounterClockwiseIcon, "Restore without Pyo"],
      [UsersThreeIcon, "Teams and roles"],
      [PackageIcon, "Private registries"],
      [HardDrivesIcon, "Backups of Pyo itself"],
    ],
  },
  {
    id: "automate",
    title: "Automate",
    body: "Work from the dashboard, your terminal, your code or your AI assistant.",
    items: [
      [TerminalIcon, "The pyo CLI"],
      [GearSixIcon, "Config in your repo"],
      [WebhooksLogoIcon, "Deploy hooks"],
      [CodeIcon, "API and scoped keys"],
      [BrainIcon, "MCP for AI assistants"],
      [CubeTransparentIcon, "Sandbox", "/sandbox"],
      [HeartbeatIcon, "Keeps running without Pyo"],
      [CubeIcon, "No lock-in"],
    ],
  },
];

/** The grid the feature cards sit in. */
export function FeatureGrid({
  children,
  className = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <ul className={`grid gap-3 ${className}`}>{children}</ul>;
}

/** One feature: an icon, a title and a line, linking to its page if any. */
export function FeatureCard({
  icon,
  color,
  title,
  body,
  page,
  tag,
}: {
  icon: Icon;
  /** Its icon's colour (iconColor). */
  color?: string;
  title: string;
  body: string;
  page?: "/sandbox" | "/db";
  tag?: ReactNode;
}) {
  const card = (
    <>
      <IconTile icon={icon} color={color} />
      <h4 className="mt-3 inline-flex flex-wrap items-center gap-1 text-[14px] font-semibold">
        {title}
        {page ? (
          <ArrowRightIcon
            size={12}
            className="text-muted-foreground transition-transform group-hover/card:translate-x-0.5"
          />
        ) : null}
        {tag}
      </h4>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
        {body}
      </p>
    </>
  );
  return page ? (
    <li>
      <Link
        to={page}
        className="group/card block h-full rounded-xl border border-frame-border bg-muted p-4 transition-colors hover:bg-accent"
      >
        {card}
      </Link>
    </li>
  ) : (
    <li className="rounded-xl border border-frame-border bg-muted p-4">{card}</li>
  );
}

/** One feature in a group's list: its icon and its name, linking to its page if any. */
export function FeatureName({
  icon: ItemIcon,
  color,
  title,
  page,
}: {
  icon: Icon;
  color: string;
  title: string;
  page?: "/sandbox" | "/db";
}) {
  const name = (
    <>
      <ItemIcon size={16} className={`shrink-0 ${color}`} />
      <span>
        {title}
        {page ? (
          <ArrowRightIcon
            size={12}
            className="-mt-px ml-1 inline text-muted-foreground transition-transform group-hover/name:translate-x-0.5"
          />
        ) : null}
      </span>
    </>
  );
  const row = "flex items-center gap-2.5 whitespace-nowrap text-[14px] text-foreground/90";
  return page ? (
    <Link to={page} className={`group/name ${row} transition-colors hover:text-foreground`}>
      {name}
    </Link>
  ) : (
    <span className={row}>{name}</span>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-14">
      <div className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <h2 className="max-w-2xl text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
          A modern cloud platform, on hardware you own or rent
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">
          Everything you'd expect from a hosted platform, with your servers and
          your data.
        </p>

        <div className="mt-12 space-y-12 lg:space-y-16">
          {GROUPS.map((group, groupIndex) => (
            <div
              key={group.id}
              id={group.id}
              className="grid scroll-mt-20 gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10"
            >
              <div className="lg:sticky lg:top-24 lg:self-start">
                <h3 className="text-[20px] font-semibold tracking-tight">
                  {group.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
                  {group.body}
                </p>
              </div>
              <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map(([ItemIcon, title, page], i) => (
                  <li key={title}>
                    <FeatureName
                      icon={ItemIcon}
                      color={iconColor(i + groupIndex)}
                      title={title}
                      page={page}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <TemplatesShowcase />
      </div>
    </section>
  );
}

/** Popular templates by their logos, featured first; the rest are a click away. */
const SHOWN = [...templates.filter((t) => t.featured), ...templates.filter((t) => !t.featured)]
  .filter((t) => t.logo)
  .slice(0, 11);

export function TemplatesShowcase() {
  const more = templates.length - SHOWN.length;
  return (
    <div id="templates" className="mt-16 scroll-mt-20 lg:mt-24">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="flex flex-col rounded-xl border border-frame-border bg-muted p-7 sm:p-9">
          <h3 className="text-balance text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
            One-click templates
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {templates.length} databases, tools and apps, ready to run on
            your servers. Pick one and Pyo handles the rest: storage, health
            checks and generated passwords.
          </p>
          <div className="mt-7 lg:mt-auto lg:pt-8">
            <RouteButton to="/templates">
              Browse all templates
              <ArrowRightIcon size={14} />
            </RouteButton>
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {SHOWN.map((t) => (
            <li key={t.id}>
              <Link
                to="/templates/$id"
                params={{ id: t.id }}
                className="group/tile flex h-full flex-col gap-3 rounded-xl border border-frame-border bg-muted p-4 transition-colors hover:bg-accent"
              >
                <TemplateLogo template={t} />
                <span className="truncate text-[13.5px] font-medium">
                  {t.name}
                </span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              to="/templates"
              className="group/more flex h-full flex-col justify-between gap-3 rounded-xl border border-dashed border-input p-4 transition-colors hover:bg-accent"
            >
              <span className="text-[22px] font-semibold leading-10 tracking-tight">
                +{more}
              </span>
              <span className="inline-flex items-center gap-1 text-[13.5px] font-medium text-foreground/85">
                more
                <ArrowRightIcon
                  size={12}
                  className="transition-transform group-hover/more:translate-x-0.5"
                />
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
