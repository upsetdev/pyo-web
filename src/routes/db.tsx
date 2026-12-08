import {
  ArrowsClockwiseIcon,
  ArrowsOutIcon,
  CheckIcon,
  ClockCounterClockwiseIcon,
  DatabaseIcon,
  DownloadSimpleIcon,
  FileTextIcon,
  HardDrivesIcon,
  LightningIcon,
  LockKeyIcon,
  PlugsConnectedIcon,
  ShieldCheckIcon,
  StackIcon,
  UsersThreeIcon,
  type Icon,
} from "@phosphor-icons/react";
import { createFileRoute } from "@tanstack/react-router";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import type { ReactNode } from "react";
import { ButtonLink, RouteButton } from "~/components/Button";
import { DatabaseOverview, Failover, PointInTime, ReadReplicas } from "~/components/DatabaseDiagrams";
import { IconTile, iconColor } from "~/components/Features";
import { PageSky } from "~/components/PageSky";
import { Install } from "~/components/Sections";
import { seo } from "~/lib/seo";

export const Route = createFileRoute("/db")({
  head: () =>
    seo({
      path: "/db",
      title: "Pyo DB: Postgres, MySQL and Redis-compatible KV on your own servers | Pyo",
      description:
        "Postgres, MySQL and Redis-compatible KV with failover, read replicas and point-in-time recovery. Open source, on your own infrastructure.",
      card: {
        badge: "Databases",
        title: "Postgres, MySQL and KV on your own servers",
        description: "With failover, read replicas and point-in-time recovery.",
      },
    }),
  component: DatabasesPage,
});

// Everything here is checked against the databases page in the docs. Keep it
// that way: a number or a limit that changes there changes here.

/** An engine: its name, the line under it, and what it has. */
const ENGINES: [string, string, string[]][] = [
  [
    "Postgres",
    "Relational database",
    [
      "Connection pooler built in",
      "1 to 5 read replicas",
      "Restore to any moment",
      "pgvector, pg_cron and TimescaleDB",
    ],
  ],
  [
    "MySQL",
    "Relational database",
    [
      "Failover with 2 or 4 replicas",
      "Restore up to the latest backup",
      "Import from a URL or a dump file",
      "From 1 GiB of memory",
    ],
  ],
  [
    "KV",
    "Redis-compatible key-value store",
    [
      "Works with Redis clients",
      "REST API for serverless code",
      "1 to 4 read replicas",
      "JSON, Bloom filters and vector search",
    ],
  ],
];

const STAYS_UP: [Icon, string, string][] = [
  [
    HardDrivesIcon,
    "Replicas on other servers",
    "A primary and 2 or more replicas, spread across your servers.",
  ],
  [
    PlugsConnectedIcon,
    "KV keeps its address",
    "REDIS_URL follows a failover within seconds.",
  ],
  [
    StackIcon,
    "Restarts one at a time",
    "A Postgres restart goes one instance at a time, so the database stays available.",
  ],
];

const GROWS: [Icon, string, string][] = [
  [
    ArrowsOutIcon,
    "Read replicas",
    "Extra copies that only serve reads.",
  ],
  [
    LightningIcon,
    "Connection pooler",
    "Postgres connections share a small pool. ORMs like Prisma work through it.",
  ],
  [
    DatabaseIcon,
    "Resize it",
    "Four sizes, or your own. Storage can grow, never shrink.",
  ],
];

const STATS: [string, string][] = [
  ["1 to 5", "read replicas for Postgres"],
  ["1,000 GiB", "of storage at most"],
];

const GOES_BACK: [Icon, string, string][] = [
  [
    ShieldCheckIcon,
    "A restore never overwrites",
    "Pyo fills a new database. The original stays as it is.",
  ],
  [
    HardDrivesIcon,
    "In your own bucket",
    "An S3-compatible bucket, or Pyo's built-in store. Kept for 1 to 90 days.",
  ],
  [
    ClockCounterClockwiseIcon,
    "MySQL and KV",
    "MySQL restores up to its latest daily backup. KV takes daily or weekly snapshots that you restore yourself.",
  ],
];

/** A variable a connected service gets, and what it is. */
const VARIABLES: [string, string][] = [
  ["DATABASE_URL", "Postgres or MySQL"],
  ["DATABASE_URL_DIRECT", "Postgres without the pooler, for migrations"],
  ["DATABASE_URL_READ", "Postgres read replicas"],
  ["REDIS_URL", "KV"],
  ["KV_REST_API_URL", "KV over HTTP"],
];

const REST = `curl "$KV_REST_API_URL" \\
  -H "Authorization: Bearer $KV_REST_API_TOKEN" \\
  -d '["SET", "my-key", "hello"]'

curl "$KV_REST_API_URL/get/my-key" \\
  -H "Authorization: Bearer $KV_REST_API_TOKEN"`;

const ALSO: [Icon, string, string][] = [
  [DownloadSimpleIcon, "Import your data", "From a connection URL, or a dump file up to 10 GiB."],
  [LockKeyIcon, "Deletion protection", "On for every new database."],
  [FileTextIcon, "Logs and events", "Live logs, and a list of failovers, backups and restores."],
  [UsersThreeIcon, "Shared by the team", "Any of your team's services on the same cluster can use it."],
  [ShieldCheckIcon, "Private to its cluster", "Only services in the same cluster can reach it."],
  [ArrowsClockwiseIcon, "Kept up to date", "Pyo updates the database software when it updates itself."],
];

const H2 = "text-balance text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]";

/** A heading, a line under it, a list of points, and a drawing next to them. */
function Story({
  title,
  body,
  points,
  drawing,
  flip,
  children,
}: {
  title: string;
  body: string;
  points: [Icon, string, string][];
  drawing: ReactNode;
  /** The drawing on the left, on a wide screen. */
  flip?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={`mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 pt-24 sm:pt-32 lg:gap-14 ${flip ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"}`}>
      <div className={`min-w-0 ${flip ? "lg:order-2" : ""}`}>
        <h2 className={H2}>{title}</h2>
        <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">{body}</p>
        {children}
        <ul className="mt-8 space-y-5">
          {points.map(([ItemIcon, name, text], i) => (
            <li key={name} className="flex gap-4">
              <IconTile icon={ItemIcon} color={iconColor(i)} />
              <div>
                <h3 className="text-[15px] font-semibold">{name}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="min-w-0">{drawing}</div>
    </section>
  );
}

function DatabasesPage() {
  return (
    <main>
      <PageSky className="max-w-3xl" center>
        <span className="badge">Pyo DB</span>
        <h1 className="mt-6 text-balance text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[52px]">
          Postgres, MySQL and KV on your own servers
        </h1>
        {/* The title is the answer, and this line is the problem it answers, as on the home page. */}
        <p className="mt-4 max-w-2xl text-balance text-[16px] leading-relaxed text-muted-foreground sm:text-[18px]">
          Stop paying extra for managed databases.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/docs/databases">Read the docs</ButtonLink>
          <RouteButton to="/" hash="install" variant="secondary">
            Deploy now
          </RouteButton>
        </div>
      </PageSky>

      <section className="mx-auto max-w-4xl px-5 pt-6 sm:pt-10">
        <DatabaseOverview />
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:pt-28">
        <h2 className={`max-w-2xl ${H2}`}>Three engines</h2>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">
          A new database is ready in a minute or two.
        </p>
        <ul className="mt-10 grid gap-3 md:grid-cols-3">
          {ENGINES.map(([name, line, has], i) => (
            <li key={name} className="rounded-xl border border-frame-border bg-muted p-6">
              <IconTile icon={DatabaseIcon} color={iconColor(i)} />
              <h3 className="mt-4 text-[20px] font-semibold tracking-tight">{name}</h3>
              <p className="mt-1 text-[14px] text-muted-foreground">{line}</p>
              <ul className="mt-5 space-y-2.5">
                {has.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[14px] leading-snug">
                    <CheckIcon size={15} weight="bold" className="mt-0.5 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <Story
        title="Stays up when a server goes down"
        body="A replica takes over when the primary's server is lost."
        points={STAYS_UP}
        drawing={<Failover />}
      />

      <Story
        flip
        title="Grows with your traffic"
        body="Start small. Add read replicas and storage as you grow."
        points={GROWS}
        drawing={<ReadReplicas />}
      >
        <dl className="mt-8 grid grid-cols-2 gap-3">
          {STATS.map(([value, label]) => (
            <div key={label} className="rounded-xl border border-frame-border bg-muted p-4">
              <dt className="sr-only">{label}</dt>
              <dd className="text-[26px] font-semibold leading-none tracking-[-0.02em]">{value}</dd>
              <dd className="mt-2 text-[13px] leading-snug text-muted-foreground">{label}</dd>
            </div>
          ))}
        </dl>
      </Story>

      <Story
        title="Go back to any moment"
        body="Postgres archives every change. Restore it to any moment in the days you keep."
        points={GOES_BACK}
        drawing={<PointInTime />}
      />

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pt-24 sm:pt-32 lg:grid-cols-2 lg:gap-14">
        <div className="min-w-0">
          <h2 className={H2}>Connect a service in one click</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">
            Pyo adds these variables to your service as secrets. Redeploy
            the service to use them.
          </p>
          <ul className="list-rows mt-8 overflow-hidden rounded-xl border border-frame-border bg-muted">
            {VARIABLES.map(([name, what]) => (
              <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-3.5">
                <code className="font-mono text-[13px] font-medium">{name}</code>
                <span className="text-[13.5px] text-muted-foreground">{what}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 self-end">
          <p className="mb-4 text-[15px] leading-relaxed text-muted-foreground">
            With the REST API on, KV takes Redis commands over HTTP.
          </p>
          <DynamicCodeBlock
            lang="bash"
            code={REST}
            codeblock={{ title: "Terminal", className: "my-0 border-frame-border" }}
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <h2 className={`max-w-2xl ${H2}`}>Also built in</h2>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALSO.map(([ItemIcon, title, body], i) => (
            <li key={title} className="rounded-xl border border-frame-border bg-muted p-5">
              <IconTile icon={ItemIcon} color={iconColor(i)} />
              <h3 className="mt-3 text-[15px] font-semibold">{title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <Install />
    </main>
  );
}
