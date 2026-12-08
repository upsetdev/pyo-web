import { ArchiveIcon, CubeIcon } from "@phosphor-icons/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { BLUE, BLUE_SIDE, LINE, Label, Slab, Wire, along, ground } from "./IsoDiagram";
import { Caption, Frame, Pack, between } from "./TourDiagrams";

/*
  Drawings for the databases page, in the hero drawing's manner (IsoDiagram).
  A database is a drum, blue when it is the primary. Each story loops, and
  only while its drawing is on screen, so one moves at a time.
*/

/** Slow at both ends, from 0 to 1. */
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
/** How far along `t` is between two moments, from 0 to 1. */
const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));

/**
 * Seconds into the story, from 0 to `loop` and round again, counted only
 * while the drawing is on screen. Less motion: it stands at `still`, the
 * moment that makes the drawing's point.
 */
function useLoop(still: number, loop: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(still);
      return;
    }
    let raf = 0;
    let last = -1;
    /** Milliseconds played before this stretch, and when this stretch began. */
    let played = 0;
    let since = 0;
    let running = false;
    const tick = (now: number) => {
      const next = Math.round((((played + now - since) / 1000) % loop) * 30) / 30;
      if (next !== last) {
        last = next;
        setT(next);
      }
      raf = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          since = performance.now();
          raf = requestAnimationFrame(tick);
        } else if (!entry.isIntersecting && running) {
          running = false;
          played += performance.now() - since;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [still, loop]);
  return [ref, t] as const;
}

/** The story starts again without a jump: the drawing dims out at the end of a round and back in at the start. */
const dim = (t: number, loop: number) => 0.35 + 0.65 * Math.min(part(t, 0, 0.4), 1 - part(t, loop - 0.4, loop));

/** A database: a drum standing at (u, v), blue when it is the primary. */
function Drum({ u, v, r = 30, h = 48, z = 8, on, opacity }: { u: number; v: number; r?: number; h?: number; z?: number; on?: boolean; opacity?: number }) {
  // Where a ring is widest on the page.
  const a = r / Math.SQRT2;
  return (
    <g opacity={opacity}>
      <Slab u={u - r} v={v - r} w={2 * r} d={2 * r} z={z} h={h} r={r} fill={on ? BLUE : undefined} side={on ? BLUE_SIDE : undefined} />
      {/* Its rings, on the side that faces us. */}
      {h > 20
        ? [1, 2].map((i) => (
            <g key={i} transform={ground(z + (h * i) / 3)}>
              <path d={`M${u - a} ${v - a}A${r} ${r} 0 0 0 ${u + a} ${v + a}`} fill="none" {...LINE} stroke={on ? "#fff" : "currentColor"} opacity={on ? 0.55 : 0.4} />
            </g>
          ))
        : null}
    </g>
  );
}

/** A server: a plate with its name and what it does now on its front, and room for a drum behind them. */
function Machine({ u, v, w = 150, d = 150, name, now, opacity, children }: { u: number; v: number; w?: number; d?: number; name: string; now: string; opacity?: number; children?: ReactNode }) {
  return (
    <Slab u={u} v={v} w={w} d={d} h={8} r={14} opacity={opacity}>
      {children}
      <Caption u={u + w / 2} v={v + d - 32} name={name} now={now} />
    </Slab>
  );
}

/** A word lying on the ground next to a line. */
function Word({ u, v, text }: { u: number; v: number; text: string }) {
  return (
    <g transform={ground()}>
      <text x={u} y={v} textAnchor="middle" fontSize={10.5} fontWeight={500} fill="currentColor" opacity={0.6}>{text}</text>
    </g>
  );
}

/** What the story is at, in level type under the drawing. Its height is kept, so nothing moves when the words change. */
function Now({ text }: { text: string }) {
  return (
    <p aria-hidden className="mt-2 flex items-start justify-center gap-2 text-center text-[13.5px] font-medium leading-5 text-foreground">
      <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-primary" />
      {text}
    </p>
  );
}

/** Your service, as a card. */
function Service({ u = -300, v = -45 }: { u?: number; v?: number }) {
  return (
    <Slab u={u} v={v} w={90} d={90} h={12} r={14}>
      <Label u={u + 45} v={v + 48} icon={CubeIcon} text="Your service" stacked />
    </Slab>
  );
}

const TO_PRIMARY: [number, number][] = [[-210, 0], [-75, 0]];
const TO_SECOND: [number, number][] = [[0, 75], [0, 185]];
const TO_THIRD: [number, number][] = [[75, 0], [185, 0]];

// ── Overview: a service, a primary, two replicas and the backups ───────────

const TO_BACKUPS: [number, number][] = [[75, 260], [170, 260]];

/** A database with high availability: your service talks to the primary, which keeps two replicas and the backups up to date. */
export function DatabaseOverview() {
  return (
    <div className="mx-auto aspect-[830/460] w-full">
      <Frame box="-320 -235 830 460" label="Your service connects to the primary database on one server. Replicas on two other servers and the backups follow it">
        <Wire points={TO_PRIMARY} />
        <Wire points={TO_SECOND} />
        <Wire points={TO_THIRD} />
        <Wire points={TO_BACKUPS} />
        <Machine u={185} v={-75} name="Server 3" now="Replica" />
        <Drum u={260} v={-22} />
        <Machine u={-75} v={-75} name="Server 1" now="Primary" />
        <Drum u={0} v={-22} on />
        <Service />
        <Slab u={170} v={215} w={90} d={90} h={12} r={14}>
          <Label u={215} v={263} icon={ArchiveIcon} text="Backups" stacked />
        </Slab>
        <Machine u={-75} v={185} name="Server 2" now="Replica" />
        <Drum u={0} v={238} />
      </Frame>
    </div>
  );
}

// ── Failover: the primary's server is lost, and a replica takes over ───────

const TO_NEW_PRIMARY: [number, number][] = [[-210, 25], [-150, 25], [-150, 260], [-75, 260]];

export function Failover() {
  const [ref, t] = useLoop(4.6, 9);
  const lost = t >= 2 && t < 6.2;
  const taken = t >= 3.2;
  const status =
    t < 2 ? "Server 1 runs the primary"
    : t < 3.2 ? "Server 1 is lost"
    : t < 6.2 ? "Server 2 takes over"
    : "Server 1 returns as a replica";
  // The lost server fades, and comes back when it returns.
  const first = t < 2 ? 1 : t < 6.2 ? 1 - 0.78 * part(t, 2, 2.5) : 0.22 + 0.78 * part(t, 6.2, 6.8);
  return (
    <div ref={ref}>
      <div className="mx-auto aspect-[695/460] w-full" style={{ opacity: dim(t, 9) }}>
        <Frame box="-320 -235 695 460" label="The server that runs the primary database is lost. The replica on another server takes over as the primary, and the lost server later returns as a replica">
          {taken ? <Wire points={TO_NEW_PRIMARY} /> : t < 2 ? <Wire points={TO_PRIMARY} /> : null}
          <Machine u={185} v={-75} name="Server 3" now="Replica" />
          <Drum u={260} v={-22} />
          <Machine u={-75} v={-75} name="Server 1" now={lost ? "Lost" : t < 2 ? "Primary" : "Replica"} opacity={first} />
          <Drum u={0} v={-22} on={t < 2} opacity={first} />
          <Service />
          <Machine u={-75} v={185} name="Server 2" now={taken ? "Primary" : "Replica"} />
          <Drum u={0} v={238} on={taken} />
        </Frame>
      </div>
      <Now text={status} />
    </div>
  );
}

// ── Read replicas: more copies take the reads ──────────────────────────────

const READS: [number, number][] = [[-210, 25], [-180, 25], [-180, 240], [-130, 240]];
const TO_COPIES: [number, number][] = [[0, 75], [0, 170]];
/** When each read replica is added. */
const ADDED = [0, 2.6, 5.2];

export function ReadReplicas() {
  const [ref, t] = useLoop(6.5, 8.5);
  const n = ADDED.filter((from) => t >= from).length;
  return (
    <div ref={ref}>
      <div className="mx-auto aspect-[720/385] w-full" style={{ opacity: dim(t, 8.5) }}>
        <Frame box="-320 -150 720 385" label="Your service writes to the primary and reads from the read replicas. More read replicas are added as reads grow">
          <Wire points={TO_PRIMARY} />
          <Wire points={TO_COPIES} />
          <Wire points={READS} />
          <Word u={-142} v={-9} text="writes" />
          <Word u={-155} v={232} text="reads" />
          {/* A write now and then, and reads all the time. */}
          <Pack at={between(t % 2.8, 0.3, 1.2, TO_PRIMARY)} />
          <Pack at={along(READS, (t % 1.3) / 1.3)} />
          <Machine u={-75} v={-75} name="Primary" now="Takes the writes" />
          <Drum u={0} v={-22} on />
          <Service />
          <Machine u={-130} v={170} w={260} d={140} name="Read replicas" now={n === 1 ? "1 copy" : `${n} copies`} />
          {ADDED.map((from, i) =>
            t >= from ? <Drum key={from} u={-80 + i * 80} v={220} r={27} h={46 * (i === 0 ? 1 : ease(part(t, from, from + 0.6)))} /> : null,
          )}
        </Frame>
      </div>
      <Now text={n === 1 ? "1 read replica takes the reads" : `${n} read replicas take the reads`} />
    </div>
  );
}

// ── Point-in-time recovery: back to a moment, as a new database ────────────

const TO_ARCHIVE: [number, number][] = [[0, -140], [0, -85]];
const TO_RESTORED: [number, number][] = [[0, 85], [0, 185]];

export function PointInTime() {
  const [ref, t] = useLoop(8, 9.5);
  const status =
    t < 3.4 ? "Every change is archived"
    : t < 5.6 ? "Pick a moment"
    : "Restored as a new database";
  // How far the archive reaches along the line, and the moment that is picked.
  const reach = -120 + 240 * part(t, 0.2, 3.2);
  const picked = t < 3.4 ? null : 120 - 150 * ease(part(t, 3.6, 5));
  const restored = ease(part(t, 6.4, 7.2));
  return (
    <div ref={ref}>
      <div className="mx-auto aspect-[690/470] w-full" style={{ opacity: dim(t, 9.5) }}>
        <Frame box="-335 -250 690 470" label="Every change to the database is archived. You pick a moment, and Pyo restores the database as it was then into a new database">
          <Wire points={TO_ARCHIVE} />
          <Wire points={TO_RESTORED} />
          <Pack at={t < 3.4 ? along(TO_ARCHIVE, (t % 0.9) / 0.9) : between(t, 5.6, 6.4, TO_RESTORED)} />
          <Machine u={-75} v={-290} name="Your database" now="In use" />
          <Drum u={0} v={-237} on />
          <Slab u={-150} v={-85} w={300} d={170} h={8} r={14}>
            {/* The days the backups cover, from the oldest to now. */}
            <path d="M-120 -14H120" fill="none" {...LINE} opacity={0.3} />
            <path d={`M-120 -14H${reach}`} fill="none" stroke={BLUE} strokeWidth={2.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            {[-120, -60, 0, 60, 120].map((u) => (
              <path key={u} d={`M${u} -22V-6`} fill="none" {...LINE} opacity={0.35} />
            ))}
            <text x={-120} y={9} textAnchor="middle" fontSize={9.5} fill="currentColor" opacity={0.6}>earlier</text>
            <text x={120} y={9} textAnchor="middle" fontSize={9.5} fill="currentColor" opacity={0.6}>now</text>
            <Caption u={0} v={46} name="Backups" now={t < 3.4 ? "Archiving" : t < 5.6 ? "Pick a moment" : "Restoring"} />
          </Slab>
          {picked === null ? null : <Slab u={picked - 8} v={-22} w={16} d={16} z={8} h={12} r={5} fill={BLUE} side={BLUE_SIDE} />}
          <Machine u={-75} v={185} name="New database" now={restored === 1 ? "Ready" : "Waiting"}>
            <circle cx={0} cy={238} r={30} fill="none" {...LINE} strokeDasharray="4 4" opacity={0.4} />
          </Machine>
          {restored > 0 ? <Drum u={0} v={238} h={48 * restored} on={restored === 1} /> : null}
        </Frame>
      </div>
      <Now text={status} />
    </div>
  );
}
