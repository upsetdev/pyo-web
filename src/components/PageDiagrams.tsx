import { SparkleIcon, TerminalWindowIcon } from "@phosphor-icons/react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { BLUE, BLUE_SIDE, LINE, Label, Slab, Wire, at } from "./IsoDiagram";
import { LOGO_PATH } from "./Logo";
import { Caption, Frame, Pack, between, useClock } from "./TourDiagrams";

/*
  Drawings for the sandbox page and the install panel, in the hero drawing's
  manner (IsoDiagram). The sandbox's life loops. The install story plays once,
  when it comes into view, and stays on its last frame.
*/

/** Slow at both ends, from 0 to 1. */
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
/** How far along `t` is between two moments, from 0 to 1. */
const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));

/**
 * Seconds from 0 to `end`, counted from the moment the drawing is on screen,
 * then it stays at `end`. Less motion: it is at `end` from the start.
 */
function useOnce(end: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(end);
      return;
    }
    let raf = 0;
    const play = () => {
      let last = -1;
      const start = performance.now();
      const tick = (now: number) => {
        const next = Math.min(end, Math.round(((now - start) / 1000) * 30) / 30);
        if (next !== last) {
          last = next;
          setT(next);
        }
        if (next < end) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        play();
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [end]);
  return [ref, t] as const;
}

/** The Pyo mark on a slab's top, with its name under it. (u, v) is the middle of the two. */
function PyoMark({ u, v }: { u: number; v: number }) {
  return (
    <>
      <g transform={`translate(${u - 17} ${v - 37}) scale(1.42)`}>
        <path d={LOGO_PATH} fillRule="evenodd" fill="currentColor" />
      </g>
      <text x={u} y={v + 22} textAnchor="middle" fontSize={14} fontWeight={600} fill="currentColor">
        Pyo
      </text>
    </>
  );
}

// ── Sandbox: asked for, booted, used and deleted ───────────────────────────

const ASK: [number, number][] = [[-180, 0], [-65, 0]];
const MAKE: [number, number][] = [[0, 65], [0, 150]];
const back = (points: [number, number][]) => [...points].reverse();

/** An agent asks Pyo for a sandbox. It boots on your server, runs code, answers and is deleted. */
export function SandboxLife() {
  const t = useClock(4, 9);
  const status =
    t < 0.5 ? "Idle"
    : t < 2.1 ? "Sandbox requested"
    : t < 2.9 ? "Sandbox booting"
    : t < 5 ? "Running code"
    : t < 6.6 ? "Result sent back"
    : t < 7.4 ? "Sandbox deleted"
    : "Idle";
  // It rises as it boots and sinks away when it is deleted.
  const height = 46 * (t < 6.6 ? ease(part(t, 2.1, 2.9)) : 1 - ease(part(t, 6.6, 7.4)));
  const running = t >= 2.9 && t < 6.6;
  const there = t >= 2.1 && t < 7.4;
  return (
    <div className="mx-auto aspect-[694/329] w-full">
      <Frame box="-308 -101 694 329" label="An agent asks Pyo for a sandbox. The sandbox boots on your server, runs code, sends the result back and is deleted">
        <Wire points={ASK} />
        <Wire points={MAKE} />
        <Pack
          at={
            between(t, 0.5, 1.3, ASK) ??
            between(t, 1.3, 2.1, MAKE) ??
            between(t, 5, 5.8, back(MAKE)) ??
            between(t, 5.8, 6.6, back(ASK))
          }
        />
        <Slab u={-280} v={-50} w={100} d={100} h={12} r={14}>
          <Label u={-230} v={3} icon={SparkleIcon} text="AI agent" stacked />
        </Slab>
        <Slab u={-65} v={-65} w={130} d={130} h={18} r={17}>
          <PyoMark u={0} v={4} />
        </Slab>
        <Slab u={-90} v={150} w={180} d={180} h={8} r={14}>
          {/* Where a sandbox stands. */}
          <rect x={-32} y={178} width={64} height={64} rx={12} fill="none" {...LINE} strokeDasharray="4 4" opacity={0.4} />
          <Caption u={0} v={286} name="Your server" now={status} />
        </Slab>
        {there ? (
          <Slab
            u={-32}
            v={178}
            w={64}
            d={64}
            z={8}
            h={height}
            r={12}
            opacity={t < 6.6 ? 1 : 1 - part(t, 6.6, 7.4)}
            fill={running ? BLUE : undefined}
            side={running ? BLUE_SIDE : undefined}
          >
            {running ? <TerminalWindowIcon x={-11} y={199} size={22} color="#fff" /> : null}
          </Slab>
        ) : null}
      </Frame>
    </div>
  );
}

// ── Install: one command on a server, then Pyo runs on it ──────────────────

const COMMAND: [number, number][] = [[0, -178], [0, -90]];
const LIGHTS = 6;

/**
 * Running the install command on a server: its lights come on, then the
 * server becomes Pyo, with the Pyo mark showing on its top. It sits on the
 * install panel's blue, so its faces take the panel's blue here, and its
 * lines and type stay white.
 */
export function InstallDrawing() {
  const [ref, t] = useOnce(4.4);
  const status = t < 0.5 ? "Waiting" : t < 2.6 ? "Installing" : t < 3.4 ? "Starting" : "Pyo is running";
  const lit = Math.ceil(part(t, 1.4, 2.6) * LIGHTS);
  const shown = ease(part(t, 2.6, 3.4));
  return (
    <div ref={ref} className="mb-8 aspect-[467/287] w-full max-w-[480px]" style={{ "--background": "226 82% 45%" } as CSSProperties}>
      <Frame box="-291 -182 467 287" label="Running the install command on a server starts Pyo on it">
        <Wire points={COMMAND} />
        <Pack at={between(t, 0.5, 1.4, COMMAND)} />
        <Slab u={-45} v={-268} w={90} d={90} h={10} r={14}>
          <Label u={0} v={-220} icon={TerminalWindowIcon} text="Terminal" stacked />
        </Slab>
        <Slab u={-90} v={-90} w={180} d={180} h={26} r={16}>
          {/* The mark comes up on the server's own top: growing a little as it appears. */}
          <g opacity={shown} transform={`translate(0 -26) scale(${0.85 + 0.15 * shown}) translate(-30 -29) scale(2.5)`}>
            <path d={LOGO_PATH} fillRule="evenodd" fill="currentColor" />
          </g>
          <Caption u={0} v={55} name="Your server" now={status} />
        </Slab>
        {/* The server's lights, on the side that faces us. */}
        {Array.from({ length: LIGHTS }, (_, i) => {
          const u = -38 + i * 13;
          return (
            <polygon
              key={i}
              points={`${at(u, 90, 9)} ${at(u + 9, 90, 9)} ${at(u + 9, 90, 16)} ${at(u, 90, 16)}`}
              fill={i < lit ? BLUE : "currentColor"}
              opacity={i < lit ? 1 : 0.22}
            />
          );
        })}
      </Frame>
    </div>
  );
}
