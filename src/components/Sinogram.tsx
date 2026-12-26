/**
 * The Shepp-Logan head phantom, a standard CT test object (Shepp and Logan 1974):
 * [semi-axis a, semi-axis b, centre x, centre y, rotation in degrees, fill opacity here].
 * The opacity only separates the shapes on the page. It is not the attenuation value.
 */
const ELLIPSES: [number, number, number, number, number, number][] = [
  [0.69, 0.92, 0, 0, 0, 0.1],
  [0.6624, 0.874, 0, -0.0184, 0, 0.07],
  [0.11, 0.31, 0.22, 0, -18, 0.16],
  [0.16, 0.41, -0.22, 0, 18, 0.16],
  [0.21, 0.25, 0, 0.35, 0, 0.22],
  [0.046, 0.046, 0, 0.1, 0, 0.6],
  [0.046, 0.046, 0, -0.1, 0, 0.6],
  [0.046, 0.023, -0.08, -0.605, 0, 0.6],
  [0.023, 0.023, 0, -0.606, 0, 0.6],
  [0.023, 0.046, 0.06, -0.605, 0, 0.6],
];

const WIDTH = 720;
const HEIGHT = 470;
const STEP = 6;
const TICKS = [0, 90, 180, 270, 360];

/** Angles run one step past both ends, so that the closing edges of each band fall outside the frame. */
const ANGLES = Array.from({ length: 360 / STEP + 3 }, (_, i) => (i - 1) * STEP);

const point = (deg: number, position: number) =>
  `${Math.round((deg / 360) * WIDTH)} ${((HEIGHT / 2) * (1 - position)).toFixed(1)}`;

/** The detector positions that an ellipse covers at each projection angle, as a closed path. */
function band([a, b, x, y, rotation]: (typeof ELLIPSES)[number]) {
  const rad = Math.PI / 180;
  const edge = (side: 1 | -1) =>
    ANGLES.map((deg) => {
      const centre = x * Math.cos(deg * rad) + y * Math.sin(deg * rad);
      const turn = (deg - rotation) * rad;
      return point(deg, centre + side * Math.hypot(a * Math.cos(turn), b * Math.sin(turn)));
    });
  return `M${[...edge(1), ...edge(-1).reverse()].join("L")}Z`;
}

const TEXT = {
  en: {
    title: "CT sinogram",
    source: "Shepp-Logan phantom",
    position: "Vertical: detector position",
    angle: "Horizontal: projection angle",
    caption: "Each band is the projection of one of the 10 ellipses in the phantom.",
  },
  ko: {
    title: "CT sinogram",
    source: "Shepp-Logan phantom",
    position: "세로: detector position",
    angle: "가로: projection angle",
    caption: "Phantom은 타원 10개로 이루어져 있고, 띠 하나가 타원 하나의 projection입니다.",
  },
};

/** A CT sinogram drawn from the exact projection of each phantom ellipse. No patient data. */
export default function Sinogram({ lang }: { lang: "en" | "ko" }) {
  const t = TEXT[lang];
  return (
    <figure>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-2 border-foreground/80 py-2.5">
        <span className="text-sm font-semibold">{t.title}</span>
        <span className="text-xs text-foreground/70">{t.source}</span>
      </div>
      <p className="flex justify-between gap-x-4 border-t border-foreground/40 py-2 text-xs text-foreground/70">
        <span>{t.position}</span>
        <span>{t.angle}</span>
      </p>
      <svg
        aria-hidden
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="block h-72 w-full border border-foreground/30 bg-surface text-primary sm:h-96"
      >
        <g stroke="var(--border)">
          {[45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path key={deg} d={`M${(deg / 360) * WIDTH} 0V${HEIGHT}`} vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`M0 ${HEIGHT / 2}H${WIDTH}`} vectorEffect="non-scaling-stroke" />
        </g>
        <g fill="currentColor" stroke="currentColor">
          {ELLIPSES.map((ellipse, i) => (
            <path key={i} d={band(ellipse)} fillOpacity={ellipse[5]} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>
      <div aria-hidden className="relative h-6 font-mono text-[11px] leading-none text-foreground/70">
        {TICKS.map((deg) => (
          <span
            key={deg}
            className={`absolute top-2 ${deg === 0 ? "" : deg === 360 ? "-translate-x-full" : "-translate-x-1/2"}`}
            style={{ left: `${(deg / 360) * 100}%` }}
          >
            {deg}°
          </span>
        ))}
      </div>
      <figcaption className="break-keep text-xs leading-relaxed text-foreground/70">{t.caption}</figcaption>
    </figure>
  );
}
