import { GitBranchIcon, GlobeIcon } from "@phosphor-icons/react";
import { type ReactNode, useEffect, useState } from "react";
import { BLUE, BLUE_SIDE, C, FACE, LINE, Label, P, Rack, S, SHADE, Slab, Wire, along, at } from "./IsoDiagram";

/*
  Small drawings for the tour, in the hero drawing's manner (IsoDiagram):
  each shows one idea with three or four things on the ground, and plays
  one short story in a loop. The tour shows one for each of its pages.
*/

/** The tour's pages, each with a drawing. */
export type Drawn = "deploy" | "service" | "analytics" | "clusters" | "database" | "templates";

/** As long as the tour shows a page before it moves on (TURN in Tour.tsx). */
const LOOP = 6;

/**
 * Seconds into the story, from 0 to LOOP and round again. For someone who
 * asked for less motion it stands still at `still`, the moment that makes
 * the drawing's point.
 */
export function useClock(still: number, loop = LOOP) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(still);
      return;
    }
    let raf = 0;
    let last = -1;
    const start = performance.now();
    const tick = (now: number) => {
      // Thirty steps a second are enough, and fewer redraws.
      const next = Math.round((((now - start) / 1000) % loop) * 30) / 30;
      if (next !== last) {
        last = next;
        setT(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, loop]);
  return t;
}

/** Where something is on its way along a line, between two moments, or null outside them. */
export const between = (t: number, from: number, to: number, points: [number, number][]): [number, number] | null =>
  t >= from && t < to ? along(points, (t - from) / (to - from)) : null;

/** What travels: a small blue package on the ground. */
export function Pack({ at }: { at: [number, number] | null }) {
  return at ? <Slab u={at[0] - 9} v={at[1] - 9} w={18} d={18} h={10} r={5} fill={BLUE} side={BLUE_SIDE} /> : null;
}

/** `box`: the part of the ground the drawing fills, in the tour picture's own proportions. */
export function Frame({ label, box, children }: { label: string; box: string; children: ReactNode }) {
  return (
    <svg role="img" aria-label={label} viewBox={box} className="block h-full w-full select-none text-foreground">
      {children}
    </svg>
  );
}

/** Two lines of text on a plate: its name, and what is happening on it, in blue. */
export function Caption({ u, v, name, now }: { u: number; v: number; name: string; now: string }) {
  return (
    <>
      <text x={u} y={v} textAnchor="middle" fontSize={12} fontWeight={500} fill="currentColor">{name}</text>
      <text x={u} y={v + 16} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={BLUE}>{now}</text>
    </>
  );
}

// ── Deploy: a repository is built, started, checked and goes live ──────────

const TO_BUILD: [number, number][] = [[0, -196], [0, -130]];
const TO_SERVER: [number, number][] = [[0, -40], [0, 30]];

function DeployDrawing() {
  const t = useClock(5.2);
  const built = Math.min(1, Math.max(0, (t - 1.3) / 1.5));
  const stage = t < 1.3 ? "Queued" : t < 2.8 ? "Building" : t < 3.7 ? "Starting" : t < 4.5 ? "Health check" : "Live";
  // While it is checked the replica blinks. Live, it stays lit.
  const lit = t >= 4.5 || (t >= 3.7 && Math.floor(t * 5) % 2 === 0);
  return (
    <Frame box="-334 -215 640 403" label="A deploy: a Git repository is built, started on your server, checked and goes live">
      <Wire points={TO_BUILD} />
      <Wire points={TO_SERVER} />
      <Pack at={between(t, 0.4, 1.3, TO_BUILD) ?? between(t, 2.8, 3.7, TO_SERVER)} />
      <Slab u={-42} v={-280} w={84} d={84} h={12} r={14}>
        <Label u={0} v={-238} icon={GitBranchIcon} text="Git" stacked />
      </Slab>
      <Slab u={-70} v={-130} w={140} d={90} h={14} r={14}>
        <text x={0} y={-90} textAnchor="middle" fontSize={12} fontWeight={500} fill="currentColor">Build</text>
        <rect x={-46} y={-76} width={92} height={7} rx={3.5} fill="currentColor" opacity={0.12} />
        {built ? <rect x={-46} y={-76} width={Math.max(7, 92 * built)} height={7} rx={3.5} fill={BLUE} /> : null}
      </Slab>
      <Slab u={-90} v={30} w={180} d={170} h={8} r={12}>
        <Caption u={0} v={168} name="Your server" now={stage} />
      </Slab>
      {/* In the middle of its plate, set back from where the line comes in, so what arrives is seen arriving. */}
      <Rack u={-23} v={74} w={46} d={70} z={8} h={84} rows={6} lit={(row, col) => lit && row === 0 && col === 0} />
    </Frame>
  );
}

// ── Services: a request comes in at a domain and reaches a replica ─────────

const TO_ENTRY: [number, number][] = [[0, -216], [0, -150]];
const REPLICAS = [-100, 0, 100];
const toReplica = (u: number): [number, number][] => [[0, -70], [0, -34], [u, -34], [u, 0]];

function ServiceDrawing() {
  const t = useClock(1.8);
  // Three requests, two seconds apart, each to the next replica.
  const turn = Math.min(2, Math.floor(t / 2));
  const into = t - turn * 2;
  return (
    <Frame box="-365 -235 690 434" label="A request comes in at a domain, passes Pyo Gateway and reaches one of three replicas">
      <Wire points={TO_ENTRY} />
      {REPLICAS.map((u) => (
        <Wire key={u} points={toReplica(u)} />
      ))}
      <Pack at={between(into, 0.1, 0.7, TO_ENTRY) ?? between(into, 0.8, 1.6, toReplica(REPLICAS[turn]))} />
      <Slab u={-88} v={-268} w={176} d={52} h={14} r={16}>
        <Label u={-70} v={-242} icon={GlobeIcon} text="shop.example.com" />
      </Slab>
      <Slab u={-70} v={-150} w={140} d={80} h={16} r={14}>
        <text x={0} y={-112} textAnchor="middle" fontSize={12} fontWeight={500} fill="currentColor">Pyo Gateway</text>
        <text x={0} y={-96} textAnchor="middle" fontSize={10.5} fill="currentColor" opacity={0.6}>HTTPS</text>
      </Slab>
      <Slab u={-160} v={0} w={320} d={150} h={8} r={12}>
        <Caption u={0} v={112} name="web" now="3 replicas" />
      </Slab>
      {/* Furthest from us first. The one a request has reached is lit. */}
      {[...REPLICAS].reverse().map((u) => (
        <Slab
          key={u}
          u={u - 22}
          v={16}
          w={44}
          d={44}
          z={8}
          h={34}
          r={6}
          fill={into >= 1.6 && REPLICAS[turn] === u ? BLUE : undefined}
          side={into >= 1.6 && REPLICAS[turn] === u ? BLUE_SIDE : undefined}
        />
      ))}
    </Frame>
  );
}

// ── Clusters: one server, then more, and the replicas spread out ───────────

/** The three servers, nearest first: where each stands and how tall it is. */
const SERVERS = [
  { u: -130, h: 84 },
  { u: -23, h: 100 },
  { u: 84, h: 72 },
];
/** Replicas on each server while there are one, two and three of them. */
const SPREAD = [
  [6, 0, 0],
  [3, 3, 0],
  [2, 2, 2],
];

function ClustersDrawing() {
  const t = useClock(5);
  const count = t < 1.6 ? 1 : t < 3.4 ? 2 : 3;
  return (
    <Frame box="-341 -238 640 403" label="A cluster starts with one server. A second and a third join, and the replicas spread across them">
      <Wire points={[[0, -170], [0, -90]]} />
      <Slab u={-60} v={-260} w={120} d={90} h={16} r={14}>
        <text x={0} y={-210} textAnchor="middle" fontSize={14} fontWeight={600} fill="currentColor">Pyo</text>
      </Slab>
      <Slab u={-170} v={-90} w={340} d={190} h={8} r={12}>
        <Caption u={0} v={62} name="Your cluster" now={count === 1 ? "1 server" : `${count} servers`} />
      </Slab>
      {/* Furthest from us first. A server that hasn't joined yet is out of sight. */}
      {SERVERS.map((server, i) => ({ server, i }))
        .reverse()
        .map(({ server, i }) => (
          <g key={server.u} className={i < count ? "iso-sandbox" : "iso-sandbox iso-sandbox-off"}>
            <Rack
              u={server.u}
              v={-46}
              w={46}
              d={86}
              z={8}
              h={server.h}
              rows={5}
              lit={(row, col) => row * 5 + col < SPREAD[count - 1][i]}
            />
          </g>
        ))}
    </Frame>
  );
}

// ── Observability: what the services do shows up on a screen as it happens ─

const TO_SCREEN: [number, number][] = [[-65, -20], [-65, 70], [60, 70]];
/** The chart's line on the screen, and where it ends as the story goes on. */
const CHART = "M16 100L38 92L58 96L80 76L100 82L122 58L142 64L164 40";

function AnalyticsDrawing() {
  const t = useClock(5.6);
  // A reading leaves the services every two seconds, and the screen shows it when it arrives.
  const turn = Math.min(2, Math.floor(t / 2));
  const into = t - turn * 2;
  const arrived = turn + (into >= 1.3 ? 1 : 0);
  const [x, y] = P(60, 10, 152);
  return (
    <Frame box="-347 -256 640 403" label="Requests, errors and logs from your services show up on a screen as they happen">
      <Wire points={TO_SCREEN} />
      <Pack at={between(into, 0.3, 1.3, TO_SCREEN)} />
      <Slab u={-150} v={-170} w={170} d={150} h={8} r={12}>
        <Caption u={-65} v={-52} name="Your services" now="live" />
      </Slab>
      {[-10, -65, -120].map((u) => (
        <Slab key={u} u={u - 20} v={-150} w={40} d={40} z={8} h={30} r={6} />
      ))}
      {/* The screen: a panel standing on the ground, facing left. */}
      <path d={`M${at(60, 40, 22)}L${at(60, 40, 0)}M${at(60, 160, 22)}L${at(60, 160, 0)}`} fill="none" {...LINE} />
      <polygon points={`${at(68, 10, 22)} ${at(68, 190, 22)} ${at(68, 190, 152)} ${at(68, 10, 152)}`} fill={SHADE} {...LINE} strokeLinejoin="round" />
      <g transform={`matrix(${C},${S},0,1,${x},${y})`}>
        <rect x={0} y={0} width={180} height={130} rx={10} fill={FACE} {...LINE} />
        <text x={16} y={26} fontSize={12} fontWeight={600} fill="currentColor">Requests</text>
        <text x={164} y={26} textAnchor="end" fontSize={11} fontWeight={600} fill={BLUE}>{(38.2 + arrived * 0.3).toFixed(1)}k</text>
        <path d="M16 112H164" fill="none" {...LINE} opacity={0.3} />
        {/* The line grows by a third with each reading. */}
        <path d={CHART} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, 0.34 * arrived)} fill="none" stroke={BLUE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="transition-[stroke-dashoffset] duration-700" />
      </g>
    </Frame>
  );
}

// ── Databases: a primary and two standbys, a backup, and a failover ────────

const TO_BACKUPS: [number, number][] = [[0, -60], [0, -166]];
const INSTANCES = [-110, -23, 64];

function DatabaseDrawing() {
  const t = useClock(2);
  const failing = t >= 2.6 && t < 3.4;
  // The first instance is the primary until it goes away. Then the second is.
  const primary = t < 2.6 ? 0 : 1;
  const down = t >= 2.6 && t < 4.6;
  const now = t < 2.6 ? (t >= 0.4 && t < 1.6 ? "Backing up" : "Primary and 2 standbys") : failing ? "Failover to a standby" : down ? "Primary and 1 standby" : "Primary and 2 standbys";
  return (
    <Frame box="-333 -215 640 403" label="A database with a primary and two standbys: it is backed up, and when the primary is lost a standby takes over">
      <Wire points={TO_BACKUPS} />
      <Pack at={between(t, 0.4, 1.6, TO_BACKUPS)} />
      <Slab u={-50} v={-250} w={100} d={84} h={12} r={14}>
        <text x={0} y={-204} textAnchor="middle" fontSize={12} fontWeight={500} fill="currentColor">Backups</text>
      </Slab>
      <Slab u={-160} v={-60} w={320} d={170} h={8} r={12}>
        <Caption u={0} v={68} name="Postgres" now={now} />
      </Slab>
      {/* Furthest from us first. The primary is blue. One that is down is out of sight. */}
      {INSTANCES.map((u, i) => ({ u, i }))
        .reverse()
        .map(({ u, i }) => (
          <g key={u} className={i === 0 && down ? "iso-sandbox iso-sandbox-off" : "iso-sandbox"}>
            <Slab u={u} v={-40} w={46} d={46} z={8} h={40} r={23} fill={i === primary ? BLUE : undefined} side={i === primary ? BLUE_SIDE : undefined} />
          </g>
        ))}
    </Frame>
  );
}

// ── Templates: one is picked, and its parts appear on your server ──────────

const TEMPLATES: [number, string][] = [
  [66, "Ollama"],
  [-42, "WordPress"],
  [-150, "n8n"],
];
const FROM_TEMPLATE: [number, number][] = [[0, -186], [0, -90]];
/** What the picked template is made of, furthest from us first: where it stands and what it is. */
const PARTS: [number, string][] = [
  [80, "volume"],
  [-10, "database"],
  [-100, "service"],
];

function TemplatesDrawing() {
  const t = useClock(5);
  const picked = t >= 0.8;
  // Its parts arrive one after another once the package is there.
  const shown = t < 2.2 ? 0 : t < 2.8 ? 1 : t < 3.4 ? 2 : 3;
  return (
    <Frame box="-410 -265 690 434" label="A template is picked, and its service, its database and its volume appear on your server">
      <Wire points={FROM_TEMPLATE} />
      <Pack at={between(t, 1, 2.2, FROM_TEMPLATE)} />
      {TEMPLATES.map(([u, name]) => (
        <Slab key={name} u={u} v={-270} w={84} d={84} z={picked && u === -42 ? 8 : 0} h={12} r={14}>
          <text x={u + 42} y={-224} textAnchor="middle" fontSize={11} fontWeight={500} fill={picked && u === -42 ? BLUE : "currentColor"}>{name}</text>
        </Slab>
      ))}
      <Slab u={-170} v={-90} w={340} d={190} h={8} r={12}>
        {PARTS.map(([u, name], i) => (
          <text key={name} x={u + 20} y={-8} textAnchor="middle" fontSize={9.5} fill="currentColor" opacity={PARTS.length - i <= shown ? 0.6 : 0}>{name}</text>
        ))}
        <Caption u={0} v={62} name="Your server" now={shown === 3 ? "WordPress is live" : picked ? "Deploying" : "Pick a template"} />
      </Slab>
      {PARTS.map(([u, name], i) => (
        <g key={name} className={PARTS.length - i <= shown ? "iso-sandbox" : "iso-sandbox iso-sandbox-off"}>
          {name === "service" ? (
            <Slab u={u} v={-70} w={40} d={40} z={8} h={32} r={6} fill={BLUE} side={BLUE_SIDE} />
          ) : name === "database" ? (
            <Slab u={u} v={-70} w={40} d={40} z={8} h={32} r={20} />
          ) : (
            <Slab u={u} v={-70} w={40} d={40} z={8} h={10} r={6} />
          )}
        </g>
      ))}
    </Frame>
  );
}

const DRAWINGS: Record<Drawn, () => ReactNode> = {
  deploy: DeployDrawing,
  service: ServiceDrawing,
  analytics: AnalyticsDrawing,
  clusters: ClustersDrawing,
  database: DatabaseDrawing,
  templates: TemplatesDrawing,
};

export function TourDrawing({ name }: { name: Drawn }) {
  const Drawing = DRAWINGS[name];
  return <Drawing />;
}
