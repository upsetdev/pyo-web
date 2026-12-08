import { SparkleIcon, TerminalWindowIcon } from "@phosphor-icons/react";
import { BLUE, BLUE_SIDE, LINE, Label, Slab, Wire, at } from "./IsoDiagram";
import { LOGO_PATH } from "./Logo";
import { Caption, Frame, Pack, between, useClock } from "./TourDiagrams";

/*
  The sandbox page's drawing, in the hero drawing's manner (IsoDiagram). The
  sandbox's life loops.
*/

/** Slow at both ends, from 0 to 1. */
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
/** How far along `t` is between two moments, from 0 to 1. */
const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));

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
