import {
  CloudIcon,
  CodeIcon,
  CubeIcon,
  CubeTransparentIcon,
  GitBranchIcon,
  HardDrivesIcon,
  RocketLaunchIcon,
  SparkleIcon,
  SquaresFourIcon,
  TerminalWindowIcon,
  TrendDownIcon,
  TrendUpIcon,
  type Icon,
} from "@phosphor-icons/react";
import { type ReactNode, createContext, memo, useCallback, useContext, useEffect, useRef, useState } from "react";
import { LOGO_PATH } from "./Logo";

/*
  How Pyo fits together, as an isometric line drawing: what you deploy
  comes in from the left, Pyo is the wide slab in the middle, the ways to
  work with it are on the right, and below are your servers, sandboxes and
  the dashboard. Besides the dashes on the lines, one story plays: the
  dashboard deploys a service, scales it up and down and makes sandboxes.
  Each command goes to Pyo and on to your servers or to the sandboxes, and
  a deploy also comes in from Git, an image or a template.

  Everything is placed on a ground plane with two axes, u and v, and a
  height z. On the page, u runs up to the right and v down to the right, so
  text written along u reads left to right, rising. The drawing is plain
  SVG in the text colour, so it follows the theme.
*/

export const C = Math.cos(Math.PI / 6);
export const S = 0.5;
/** A point on the ground plane, at a height, to the page. */
export const P = (u: number, v: number, z = 0): [number, number] => [(u + v) * C, (v - u) * S - z];
export const at = (u: number, v: number, z = 0) => P(u, v, z).map((n) => n.toFixed(1)).join(",");
/** Puts what is drawn in (u, v) onto the ground plane at height z. */
export const ground = (z = 0) => `matrix(${C},${-S},${C},${S},0,${-z})`;

export const LINE = { stroke: "currentColor", strokeWidth: 1.15, vectorEffect: "non-scaling-stroke" as const };
export const FACE = "hsl(var(--background))";
/** A side face: a little darker than the panel the drawing sits on. */
export const SHADE = "color-mix(in srgb, currentColor 7%, hsl(var(--background)))";
/** A running replica, and a deploy on its way: the site's blue, and a shade darker for a side. */
export const BLUE = "hsl(var(--primary))";
export const BLUE_SIDE = "color-mix(in srgb, hsl(var(--primary)) 72%, #000)";

/** A slab with round corners: its top, and the two sides that face us. */
export function Slab({ u, v, w, d, z = 0, h, r = 10, fill = FACE, side = SHADE, opacity, children }: {
  u: number; v: number; w: number; d: number; z?: number; h: number; r?: number;
  fill?: string; side?: string; opacity?: number;
  /** Drawn on the top face, in (u, v). */
  children?: ReactNode;
}) {
  // Where the outline is widest on the page: on the two corners at its sides.
  const k = r - r / Math.SQRT2;
  const left: [number, number] = [u + k, v + k];
  const right: [number, number] = [u + w - k, v + d - k];
  return (
    <g opacity={opacity}>
      <g transform={ground(z)}>
        <rect x={u} y={v} width={w} height={d} rx={r} fill={side} {...LINE} />
      </g>
      <polygon points={`${at(...left, z + h)} ${at(...left, z)} ${at(...right, z)} ${at(...right, z + h)}`} fill={side} />
      <path d={`M${at(...left, z + h)}L${at(...left, z)}M${at(...right, z + h)}L${at(...right, z)}`} fill="none" {...LINE} />
      <g transform={ground(z + h)}>
        <rect x={u} y={v} width={w} height={d} rx={r} fill={fill} {...LINE} />
        {children}
      </g>
    </g>
  );
}

/** A box with square corners, for a server: its top and the two sides that face us, with shelves. */
export function Rack({ u, v, w, d, z, h, plain, rows = 0, lit }: {
  u: number; v: number; w: number; d: number; z: number; h: number;
  /** No shelves or lights: a plain box. */
  plain?: boolean;
  /** Rows of five cells on the right-hand side, one cell for each replica it can run. */
  rows?: number;
  /** Whether a cell is lit: a replica runs there. */
  lit?: (row: number, col: number) => boolean;
}) {
  const shelves = [];
  for (let y = z + 12; !plain && y < z + h - 6; y += 12) {
    shelves.push(`M${at(u, v + 5, y)}L${at(u, v + d - 5, y)}`);
    if (!rows) shelves.push(`M${at(u + 5, v + d, y)}L${at(u + w - 5, v + d, y)}`);
  }
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 5; c++) {
      const u0 = u + 4 + c * 8;
      const z0 = z + 8 + r * 10;
      const on = lit?.(r, c) ?? false;
      cells.push(
        <polygon
          key={`${r},${c}`}
          points={`${at(u0, v + d, z0)} ${at(u0 + 6, v + d, z0)} ${at(u0 + 6, v + d, z0 + 5)} ${at(u0, v + d, z0 + 5)}`}
          fill={on ? BLUE : "currentColor"}
          opacity={on ? 1 : 0.13}
        />,
      );
    }
  }
  return (
    <g>
      <polygon points={`${at(u, v, z + h)} ${at(u, v + d, z + h)} ${at(u, v + d, z)} ${at(u, v, z)}`} fill={SHADE} {...LINE} strokeLinejoin="round" />
      <polygon points={`${at(u, v + d, z + h)} ${at(u + w, v + d, z + h)} ${at(u + w, v + d, z)} ${at(u, v + d, z)}`} fill={SHADE} {...LINE} strokeLinejoin="round" />
      <polygon points={`${at(u, v, z + h)} ${at(u + w, v, z + h)} ${at(u + w, v + d, z + h)} ${at(u, v + d, z + h)}`} fill={FACE} {...LINE} strokeLinejoin="round" />
      <path d={shelves.join("")} fill="none" {...LINE} opacity={0.45} />
      {cells}
    </g>
  );
}

/** The three servers, furthest from us first: where each stands, how tall it is and its rows of cells. */
const RACKS = [
  { u: -272, h: 66, rows: 5 },
  { u: -326, h: 108, rows: 9 },
  { u: -380, h: 84, rows: 6 },
];
/**
 * The order the hundred cells light up in: row by row from the bottom,
 * across all three servers at once, so they fill together.
 */
const FILL = new Map(
  RACKS.flatMap((rack, i) =>
    Array.from({ length: rack.rows * 5 }, (_, n) => ({ key: `${i}:${Math.floor(n / 5)}:${n % 5}`, row: Math.floor(n / 5), rack: i, col: n % 5 })),
  )
    .sort((a, b) => a.row - b.row || a.rack - b.rack || a.col - b.col)
    .map((cell, order) => [cell.key, order] as const),
);

/** The ways into Pyo for what you deploy: from Git, from an image and from a template. */
const FROM_SOURCES: [number, number][][] = [
  [[-40, -208], [-40, -75]],
  [[-150, -208], [-150, -150], [-65, -150], [-65, -75]],
  [[-260, -208], [-260, -130], [-112, -130], [-112, -50], [-75, -50]],
];
/** The way a command takes: from the dashboard to Pyo, then from Pyo to your servers or to the sandboxes. */
const FROM_DASHBOARD: [number, number][] = [[120, 240], [35, 240], [35, 75]];
const TO_SERVERS: [number, number][] = [[-75, 50], [-214, 50]];
const TO_SANDBOXES: [number, number][] = [[-60, 75], [-60, 170]];

/** A point part of the way along a line of points. */
export function along(points: [number, number][], part: number): [number, number] {
  const lengths = points.slice(1).map(([u, v], i) => Math.hypot(u - points[i][0], v - points[i][1]));
  let left = Math.min(1, Math.max(0, part)) * lengths.reduce((sum, l) => sum + l, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] ? left / lengths[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t];
    }
    left -= lengths[i];
  }
  return points[0];
}

/** What the dashboard is doing. */
type Step = "deploy" | "up" | "down" | "sandbox";
const STEPS: Record<Step, [Icon, string]> = {
  deploy: [RocketLaunchIcon, "Deploy service"],
  up: [TrendUpIcon, "Scaling up"],
  down: [TrendDownIcon, "Scaling down"],
  sandbox: [CubeTransparentIcon, "New sandboxes"],
};

type Story = {
  /** What the dashboard is doing. */
  step: Step;
  /** Replicas running, from 0 to 100. */
  n: number;
  /** Where the packages on their way are, on the ground, furthest from us first. */
  packs: [number, number][];
  /** A deploy is on its way: nothing runs yet. */
  deploying: boolean;
  /** Which of the three sandboxes exist, one bit each. */
  boxes: number;
};

/** Slow at both ends. */
const ease = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};

/** The story's length, in seconds. */
const LOOP = 20;
/** How long a command takes to Pyo, waits there, and takes on from it. */
const TO_PYO = 1.1;
const AT_PYO = 0.15;
const ON = 0.95;
/** The dashboard's four commands: when each is shown, when it is sent, and where it goes after Pyo. */
const COMMANDS: { step: Step; shown: number; sent: number; to: [number, number][] }[] = [
  { step: "deploy", shown: 0, sent: 0.7, to: TO_SERVERS },
  { step: "up", shown: 3.8, sent: 4.3, to: TO_SERVERS },
  { step: "down", shown: 9.9, sent: 10.3, to: TO_SERVERS },
  { step: "sandbox", shown: 14.8, sent: 15.3, to: TO_SANDBOXES },
];
const ARRIVES = COMMANDS.map((c) => c.sent + TO_PYO + AT_PYO + ON);
/**
 * A sandbox has a lifetime. The three are made one after another when the
 * command arrives, and each is gone some way into the next round.
 */
const SANDBOX_LIVES = [0, 1, 2].map((i) => ({ from: ARRIVES[3] + i * 0.45, gone: 2 + i * 3 }));

/**
 * What the drawing shows happening, in a loop. The dashboard deploys a
 * service, scales it up, scales it down and makes sandboxes. Each command
 * goes as a package from the dashboard to Pyo and on to where it applies,
 * and a deploy also brings what is deployed into Pyo: from Git the first
 * time round, from an image the next and from a template after that. It
 * and takes effect when it arrives: the first replica starts, a hundred
 * run, one is left, three sandboxes appear. For someone who asked for less
 * motion, it stands at a hundred replicas and three sandboxes.
 */
function useStory(): Story {
  const [story, setStory] = useState<Story>({ step: "deploy", n: 0, packs: [], deploying: true, boxes: 7 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStory({ step: "up", n: 100, packs: [], deploying: false, boxes: 7 });
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const seconds = (now - start) / 1000;
      const t = seconds % LOOP;
      const source = FROM_SOURCES[Math.floor(seconds / LOOP) % FROM_SOURCES.length];
      const packs: [number, number][] = [];
      let step: Step = "deploy";
      for (const c of COMMANDS) {
        if (t >= c.shown) step = c.step;
        if (t >= c.sent && t < c.sent + TO_PYO) {
          // A deploy brings what is deployed along with the command, and both reach Pyo together.
          if (c.step === "deploy") packs.push(along(source, (t - c.sent) / TO_PYO));
          packs.push(along(FROM_DASHBOARD, (t - c.sent) / TO_PYO));
        } else if (t >= c.sent + TO_PYO + AT_PYO && t < c.sent + TO_PYO + AT_PYO + ON) packs.push(along(c.to, (t - c.sent - TO_PYO - AT_PYO) / ON));
      }
      let n = 0;
      if (t >= ARRIVES[2]) n = Math.round(100 - ease((t - ARRIVES[2]) / 1.8) * 99);
      else if (t >= ARRIVES[1]) n = Math.round(1 + ease((t - ARRIVES[1]) / 3.2) * 99);
      else if (t >= ARRIVES[0]) n = 1;
      const deploying = t < ARRIVES[0];
      const boxes = SANDBOX_LIVES.reduce((bits, life, i) => (t >= life.from || t < life.gone ? bits | (1 << i) : bits), 0);
      // Whole units are enough for a package, so it only redraws when one has moved.
      const where = packs.map(([u, v]) => [Math.round(u), Math.round(v)] as [number, number]);
      setStory((cur) =>
        cur.step === step && cur.n === n && cur.deploying === deploying && cur.boxes === boxes && cur.packs.join() === where.join()
          ? cur
          : { step, n, packs: where, deploying, boxes },
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return story;
}

/** The dashboard: a panel standing on the ground, facing left. It shows what it is doing, and how many replicas run. */
function Dashboard({ step, n, onTip }: { step: Step; n: number; onTip: OnTip }) {
  const [StepIcon, text] = STEPS[step];
  return (
    <Card id="dashboard" onTip={onTip}>
      <path d={`M${at(120, 240, 22)}L${at(120, 240, 0)}M${at(120, 362, 22)}L${at(120, 362, 0)}`} fill="none" {...LINE} />
      <polygon points={`${at(128, 212, 22)} ${at(128, 392, 22)} ${at(128, 392, 152)} ${at(128, 212, 152)}`} fill={SHADE} {...LINE} strokeLinejoin="round" />
      <g transform={`matrix(${C},${S},0,1,${P(120, 212, 152)[0]},${P(120, 212, 152)[1]})`}>
        <rect x={0} y={0} width={180} height={130} rx={10} fill={FACE} {...LINE} />
        <text x={16} y={26} fontSize={12} fontWeight={600} fill="currentColor">Dashboard</text>
        {/* What it is doing now. It comes in again each time that changes. */}
        <g key={step} className="iso-action">
          <rect x={16} y={40} width={148} height={34} rx={8} fill="hsl(var(--primary) / 0.1)" stroke={BLUE} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          <StepIcon x={27} y={48.5} size={17} color={BLUE} weight="bold" />
          <text x={52} y={61.5} fontSize={12.5} fontWeight={600} fill={BLUE} data-step>{text}</text>
        </g>
        {/* How many replicas run, of a hundred. */}
        <text x={16} y={99} fontSize={10.5} fill="currentColor" opacity={0.6}>Replicas</text>
        <text x={164} y={99} textAnchor="end" fontSize={10.5} fontWeight={600} fill="currentColor">{n}</text>
        <rect x={16} y={107} width={148} height={7} rx={3.5} fill="currentColor" opacity={0.12} />
        {n ? <rect x={16} y={107} width={Math.max(7, 1.48 * n)} height={7} rx={3.5} fill={BLUE} /> : null}
      </g>
    </Card>
  );
}

/** Your servers on their plate, with a service scaling up on them. */
function Servers({ n, deploying, onTip }: { n: number; deploying: boolean; onTip: OnTip }) {
  return (
    <Card id="servers" onTip={onTip}>
      <Slab u={-396} v={-4} w={182} d={150} h={8} r={12}>
        <text x={-305} y={122} textAnchor="middle" fontSize={12} fontWeight={500} fill="currentColor">Your servers</text>
        <text x={-305} y={138} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={BLUE} data-replicas>
          {deploying && !n ? "Deploying" : `${n} ${n === 1 ? "replica" : "replicas"}`}
        </text>
      </Slab>
      {RACKS.map((rack, i) => (
        <Rack
          key={rack.u}
          u={rack.u}
          v={10}
          w={46}
          d={86}
          z={8}
          h={rack.h}
          rows={rack.rows}
          lit={(row, col) => (FILL.get(`${i}:${row}:${col}`) ?? 0) < n}
        />
      ))}
    </Card>
  );
}

/** A line along the ground from point to point, and what travels along it. */
export function Wire({ points, back }: { points: [number, number][]; back?: boolean }) {
  const d = points.map(([u, v], i) => `${i ? "L" : "M"}${at(u, v)}`).join("");
  const [x, y] = P(...points[0]);
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} {...LINE} opacity={0.4} />
      <path d={d} stroke="hsl(var(--primary))" strokeWidth={2.2} vectorEffect="non-scaling-stroke" className={back ? "iso-flow iso-flow-back" : "iso-flow"} />
      <circle cx={x} cy={y} r={2.6} fill="currentColor" stroke="none" />
    </g>
  );
}

/** A label lying on a face, with an icon before it or above it. */
export function Label({ u, v, icon: ItemIcon, text, stacked }: { u: number; v: number; icon: Icon; text: string; stacked?: boolean }) {
  return stacked ? (
    <>
      <ItemIcon x={u - 11} y={v - 22} size={22} color="currentColor" />
      <text x={u} y={v + 17} textAnchor="middle" fontSize={11} fontWeight={500} fill="currentColor">{text}</text>
    </>
  ) : (
    <>
      <ItemIcon x={u} y={v - 10} size={20} color="currentColor" />
      <text x={u + 29} y={v + 4.5} fontSize={13} fontWeight={500} fill="currentColor">{text}</text>
    </>
  );
}

const SOURCES: [Icon, string, TipId][] = [
  [GitBranchIcon, "Git", "git"],
  [CubeIcon, "Image", "image"],
  [SquaresFourIcon, "Template", "template"],
];
const WAYS: [Icon, string, TipId][] = [
  [SparkleIcon, "AI agent", "agent"],
  [TerminalWindowIcon, "CLI", "cli"],
  [CodeIcon, "API", "api"],
];

/** What each card of the drawing says about itself when pointed at. */
const TIPS = {
  git: ["Deploy from Git", "Paste a repository. Pyo builds it with its Dockerfile, or with the framework it detects, and can deploy on every push."],
  image: ["Container image", "Run any image from a public registry, or from a private one with a saved login."],
  template: ["Templates", "Databases, tools and apps that deploy with their settings filled in."],
  pyo: ["Pyo", "Builds what you give it, runs it and serves it over HTTPS. Open source, and it runs on your own servers."],
  cloud: ["Pyo Cloud", "We run Pyo for you. Your services still run on your own servers."],
  connector: ["Pyo agent", "A small program on your servers. It connects out to Pyo Cloud, so you open no port for it."],
  agent: ["AI agent", "Connect an assistant over MCP. It can do everything the API can, with the access you choose."],
  cli: ["CLI", "Deploy, read logs and scale from your terminal or from CI, with the pyo command."],
  api: ["API", "Automate Pyo over HTTP, with API keys that expire."],
  servers: ["Your servers", "A laptop, a VPS or a whole cluster. Pyo adds and removes replicas as CPU and memory use changes, and moves services off a server that fails."],
  sandboxes: ["Sandboxes", "Isolated machines made through an API, for the code an AI agent writes. Each has its own kernel."],
  dashboard: ["Dashboard", "Deploy and scale services and make sandboxes here. It shows requests, errors, logs and resource use for each service."],
} as const;
type TipId = keyof typeof TIPS;
/** Tells the drawing which card the pointer is on, or that it left. */
type OnTip = (id: TipId | null) => void;
/** The card whose note is showing. */
const Shown = createContext<TipId | null>(null);

/** A card of the drawing. It lifts a little while its note shows. Pointing at it with a mouse, or tapping it, shows its note. */
function Card({ id, onTip, children }: { id: TipId; onTip: OnTip; children: ReactNode }) {
  const shown = useContext(Shown) === id;
  return (
    <g
      data-tip={id}
      className={shown ? "iso-card iso-card-on" : "iso-card"}
      // A finger enters and leaves in one tap, so only a mouse counts here.
      onPointerEnter={(e) => e.pointerType === "mouse" && onTip(id)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onTip(null)}
      onClick={() => onTip(id)}
    >
      {children}
    </g>
  );
}

/** The ground: its grid, and the lines things travel along. It never changes. */
const Ground = memo(function Ground({ cloud }: { cloud: boolean }) {
  // The grid, every 40 units.
  const grid: string[] = [];
  for (let n = -520; n <= 520; n += 40) {
    grid.push(`M${at(n, -520)}L${at(n, 520)}`);
    grid.push(`M${at(-520, n)}L${at(520, n)}`);
  }
  return (
    <>
      <defs>
        <radialGradient id="iso-fade" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(-35 -5) scale(560 330)">
          <stop offset="0.35" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="iso-grid">
          <rect x="-535" y="-305" width="1000" height="600" fill="url(#iso-fade)" />
        </mask>
      </defs>
      <path d={grid.join("")} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.09} mask="url(#iso-grid)" />

      {/* What is on your own hardware, as an area on the ground. Self-hosted,
          Pyo is inside it. With Pyo Cloud, Pyo is outside and the rest stays in. */}
      <g transform={ground()} fill="hsl(var(--primary) / 0.05)" stroke="hsl(var(--primary))" strokeWidth={1.3} strokeDasharray="5 5" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        <path className="iso-zone" style={{ opacity: cloud ? 0 : 1 }} d="M-410 -92H92V92H-24V304H-184V160H-410Z" vectorEffect="non-scaling-stroke" />
        <path className="iso-zone" style={{ opacity: cloud ? 1 : 0 }} d="M-410 -18H-96V92H-24V304H-184V160H-410Z" vectorEffect="non-scaling-stroke" />
        <text x={-300} y={177} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="hsl(var(--primary))" stroke="none">Your hardware</text>
      </g>

      {/* What you deploy, into Pyo. */}
      {FROM_SOURCES.map((points) => (
        <Wire key={points[0][0]} points={points} />
      ))}
      {/* The ways to work with it, into Pyo. */}
      <Wire points={[[180, -150], [140, -150], [140, -50], [75, -50]]} />
      <Wire points={[[180, -70], [160, -70], [160, -20], [75, -20]]} />
      <Wire points={[[180, 10], [75, 10]]} />
      {/* Self-hosted, Pyo reaches your servers. With Pyo Cloud, the agent on them connects out to it. */}
      <Wire points={[[-214, 50], [-75, 50]]} back={!cloud} />
      {/* The dashboard's commands, into Pyo. */}
      <Wire points={FROM_DASHBOARD} />
      <Wire points={[[-60, 170], [-60, 75]]} back={!cloud} />
    </>
  );
});

/** What stands behind the servers: the ways to work with Pyo, what you deploy, and Pyo. */
const Behind = memo(function Behind({ onTip, cloud }: { onTip: OnTip; cloud: boolean }) {
  return (
    <>
      {/* Furthest from us first, so nearer things lie over them. */}
      {WAYS.map(([icon, text, id], i) => (
        <Card key={id} id={id} onTip={onTip}>
          <Slab u={180} v={-176 + i * 80} w={176} d={52} h={14} r={16}>
            <Label u={200} v={-150 + i * 80} icon={icon} text={text} />
          </Slab>
        </Card>
      ))}

      {SOURCES.map(([icon, text, id], i) => (
        <Card key={id} id={id} onTip={onTip}>
          <Slab u={-82 - i * 110} v={-292} w={84} d={84} h={12} r={14}>
            <Label u={-40 - i * 110} v={-250} icon={icon} text={text} stacked />
          </Slab>
        </Card>
      ))}

      {/* Pyo: one wide, low slab, with its mark and its name. */}
      <Card id={cloud ? "cloud" : "pyo"} onTip={onTip}>
        <Slab u={-75} v={-75} w={150} d={150} h={18} r={17}>
          <rect x={-59} y={-59} width={118} height={118} rx={10} fill="none" {...LINE} opacity={0.3} />
          <g transform="translate(-17 -40) scale(1.42)">
            <path d={LOGO_PATH} fillRule="evenodd" fill="currentColor" />
          </g>
          <text x={0} y={20} textAnchor="middle" fontSize={14} fontWeight={600} fill="currentColor">{cloud ? "Pyo Cloud" : "Pyo"}</text>
          <text x={0} y={36} textAnchor="middle" fontSize={10.5} fill="currentColor" opacity={0.6}>{cloud ? "run by us" : "on your server"}</text>
        </Slab>
      </Card>

      {/* With Pyo Cloud: the agent on your servers, on the line to it. */}
      {cloud ? (
        <Card id="connector" onTip={onTip}>
          <Slab u={-162} v={34} w={54} d={32} h={8} r={9}>
            <text x={-135} y={54} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="currentColor">agent</text>
          </Slab>
          {/* On the ground under it: the agent connects out, so no port is opened on your side. */}
          <g transform={ground()} fontSize={8.5} fill="currentColor" opacity={0.7} textAnchor="middle" data-outbound>
            <text x={-136} y={80}>Outbound-only</text>
            <text x={-136} y={90}>connection</text>
          </g>
        </Card>
      ) : null}
    </>
  );
});

/** What stands in front, before the dashboard: the sandboxes. */
const InFront = memo(function InFront({ onTip, boxes }: { onTip: OnTip; boxes: number }) {
  return (
    <>
      {/* Sandboxes: made on demand, gone when their time is up, each kept inside its own boundary. */}
      <Card id="sandboxes" onTip={onTip}>
      <Slab u={-170} v={170} w={132} d={120} h={8} r={12}>
        {[-80, -120, -160].map((u) => (
          <rect key={u} x={u - 4} y={178} width={34} height={34} rx={6} fill="none" stroke="hsl(var(--primary))" strokeWidth={1.2} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        ))}
        <text x={-104} y={262} textAnchor="middle" fontSize={12} fontWeight={500} fill="currentColor">Sandboxes</text>
        <text x={-104} y={277} textAnchor="middle" fontSize={10.5} fill="currentColor" opacity={0.6}>isolated</text>
      </Slab>
      {[-80, -120, -160].map((u, i) => (
        <g key={u} className={boxes & (1 << i) ? "iso-sandbox" : "iso-sandbox iso-sandbox-off"}>
          <Rack u={u} v={182} w={26} d={26} z={8} h={24} plain />
        </g>
      ))}
      </Card>
    </>
  );
});

/** Where the note about a card goes, inside the drawing's box. */
type Tip = { id: TipId; left: number; top?: number; bottom?: number };
const TIP_WIDTH = 248;

const MODES = [
  [false, "Self-hosted", HardDrivesIcon],
  [true, "Pyo Cloud", CloudIcon],
] as const;

/** The order the notes show in by themselves: a command's way first, then the rest. */
const tour = (cloud: boolean): TipId[] => [
  "dashboard",
  ...(cloud ? (["cloud", "connector"] as const) : (["pyo"] as const)),
  "servers",
  "sandboxes",
  "agent",
  "cli",
  "api",
  "git",
  "image",
  "template",
];

export function IsoDiagram({ label }: { label: string }) {
  const { step, n, packs, deploying, boxes } = useStory();
  /** Which way of running Pyo the drawing shows. */
  const [cloud, setCloud] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  /** The visitor chose the note that shows, by pointing at a card or tapping it. */
  const [held, setHeld] = useState(false);
  /** How far the notes have got by themselves. */
  const turn = useRef(-1);

  // Over the card it is about, or under it when the card is near the top.
  const place = useCallback((id: TipId): Tip | null => {
    const frame = box.current?.getBoundingClientRect();
    const r = box.current?.querySelector(`[data-tip="${id}"]`)?.getBoundingClientRect();
    if (!frame || !r) return null;
    const left = Math.min(Math.max(r.left + r.width / 2 - frame.left - TIP_WIDTH / 2, 0), Math.max(0, frame.width - TIP_WIDTH));
    return r.top - frame.top > 120 ? { id, left, bottom: frame.bottom - r.top + 8 } : { id, left, top: r.bottom - frame.top + 8 };
  }, []);

  const onTip = useCallback<OnTip>(
    (id) => {
      setHeld(id !== null);
      setTip(id ? place(id) : null);
    },
    [place],
  );

  // Left alone, the notes show one after another. Not for someone who asked
  // for less motion, and not on a phone, where a note would hide the drawing.
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((box.current?.clientWidth ?? 0) < 560) return;
    const ids = tour(cloud);
    let timer = window.setTimeout(function next() {
      turn.current = (turn.current + 1) % ids.length;
      setTip(place(ids[turn.current]));
      timer = window.setTimeout(next, 3600);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [held, cloud, place]);

  // A note opened by a tap closes on the next tap anywhere but on a card.
  useEffect(() => {
    if (!held) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".iso-card")) onTip(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [held, onTip]);

  return (
    <div>
      <div ref={box} className="relative aspect-[1000/600] w-full">
        <svg
          role="img"
          aria-label={`${label}. ${cloud ? "With Pyo Cloud, Pyo is run for you and an agent on your servers connects out to it." : "Self-hosted, Pyo runs on your own servers."}`}
          viewBox="-535 -305 1000 600"
          className="block h-full w-full select-none text-foreground"
        >
          <Shown.Provider value={tip?.id ?? null}>
            <Ground cloud={cloud} />
            {/* What is on its way: small packages on the ground, under everything that stands on it. */}
            {packs.map(([u, v], i) => (
              <Slab key={i} u={u - 9} v={v - 9} w={18} d={18} h={10} r={5} fill={BLUE} side={BLUE_SIDE} />
            ))}
            <Behind onTip={onTip} cloud={cloud} />
            <Servers n={n} deploying={deploying} onTip={onTip} />
            <InFront onTip={onTip} boxes={boxes} />
            <Dashboard step={step} n={n} onTip={onTip} />
          </Shown.Provider>
        </svg>
        {tip ? (
          <div
            key={tip.id}
            role="tooltip"
            className="pointer-events-none absolute z-10 animate-tip-in rounded-xl border border-card-border bg-card px-3.5 py-3 text-left shadow-pop"
            style={{ left: tip.left, top: tip.top, bottom: tip.bottom, width: TIP_WIDTH }}
          >
            <p className="text-[13px] font-semibold text-foreground">{TIPS[tip.id][0]}</p>
            <p className="mt-1 text-[12.5px] leading-[1.45] text-muted-foreground">{TIPS[tip.id][1]}</p>
          </div>
        ) : null}
      </div>
      {/* Self-hosted or Pyo Cloud: the drawing shows where Pyo runs in each. */}
      <div className="mt-3 flex justify-center">
        <div role="group" aria-label="How Pyo runs" className="inline-flex rounded-full border border-frame-border bg-muted p-1">
          {MODES.map(([value, name, ModeIcon]) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              title={name}
              aria-pressed={cloud === value}
              onClick={() => {
                setCloud(value);
                setTip(null);
                // The notes start again at Pyo, which is what changed.
                turn.current = 0;
              }}
              className={`grid h-8 w-10 place-items-center rounded-full transition-colors ${
                cloud === value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ModeIcon size={17} weight={cloud === value ? "fill" : "regular"} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
