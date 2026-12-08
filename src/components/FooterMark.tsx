// The name at the page's very end: its letters in outline, as wide as the
// footer, strong at the top and thinning out to almost nothing at their feet.

const WIDTH = 1000;
const HEIGHT = 460;
/**
 * The type, sized so the letters' ink is exactly as wide as the box and
 * their tails end at its bottom. The numbers are Inter's at weight 700:
 * "pyo" is 1.7165 em of ink, starts 0.06 em in, and hangs 0.22 em.
 */
const SIZE = WIDTH / 1.7165;
const word = {
  x: -0.06 * SIZE,
  y: HEIGHT - SIZE * 0.22,
  fontSize: SIZE,
  fontWeight: 700,
};

export function FooterMark({ name }: { name: string }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full select-none text-foreground">
      <defs>
        <linearGradient id="foot-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </linearGradient>
        {/* The line fades downward, and only its outer half shows: a letter
            made of overlapping shapes, like the y, would otherwise show
            where they cross. */}
        <mask id="foot-mark" maskUnits="userSpaceOnUse" x={-20} y={-20} width={WIDTH + 40} height={HEIGHT + 40}>
          <rect x={-20} y={-20} width={WIDTH + 40} height={HEIGHT + 40} fill="url(#foot-fade)" />
          <text {...word} fill="#000">
            {name}
          </text>
        </mask>
      </defs>
      <text
        {...word}
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        // Half of the line shows: 1.5px on a phone, 2px on a wide page. A little stronger on the dark page.
        className="stroke-[3px] opacity-60 md:stroke-[4px] dark:opacity-90"
        mask="url(#foot-mark)"
      >
        {name}
      </text>
    </svg>
  );
}
