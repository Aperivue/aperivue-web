/* The drawing is 9.1 cm wide and 4.1 cm deep at 100 units per cm (scripts/draw-figures.py). */
const WIDTH = 910;
const DEPTH = 410;
/** The 1.6 cm nodule, measured across. */
const CALIPER = { x1: 204, x2: 364, y: 206 };

const TEXT = {
  en: {
    alt: "Schematic cross-section of the neck at the level of the thyroid, with a 1.6 cm nodule in the right lobe",
    caption: "Cross-section of the thyroid, right side of the patient on the left. A drawing, not a patient image.",
    labels: { trachea: "Trachea", lobe: "Left lobe", cca: "CCA", ijv: "IJV", oesophagus: "Esophagus" },
  },
  ko: {
    alt: "갑상선 높이의 목 횡단면 모식도. 우엽에 1.6 cm 결절이 있다.",
    caption: "갑상선 횡단면. 왼쪽이 환자의 오른쪽입니다. 환자 영상이 아니라 그린 그림입니다.",
    labels: { trachea: "기관", lobe: "좌엽", cca: "총경동맥", ijv: "내경정맥", oesophagus: "식도" },
  },
};

function Label({ x, y, wide, children }: { x: number; y: number; wide?: boolean; children: string }) {
  return (
    <span
      className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] leading-none text-[#24323b] ${wide ? "hidden sm:block" : ""}`}
      style={{ left: `${(x / WIDTH) * 100}%`, top: `${(y / DEPTH) * 100}%` }}
    >
      {children}
    </span>
  );
}

/** Drawn cross-section of the thyroid with calipers on the nodule and a depth scale in cm. */
export default function ThyroidFigure({ lang }: { lang: "en" | "ko" }) {
  const t = TEXT[lang];
  const { x1, x2, y } = CALIPER;
  return (
    <div>
      {/* The paper stays white in the dark theme, like a printed plate. */}
      <div className="flex border border-border bg-white">
        <div className="relative flex-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG gains nothing from next/image */}
          <img src="/figures/thyroid.svg" alt={t.alt} width={WIDTH} height={DEPTH} className="block h-auto w-full" />
          <div aria-hidden>
            <svg viewBox={`0 0 ${WIDTH} ${DEPTH}`} className="absolute inset-0 h-full w-full" fill="none" stroke="#0f171c">
              <path d={`M${x1} ${y}H${x2}`} strokeWidth="1.2" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
              {[x1, x2].map((x) => (
                <path key={x} d={`M${x - 9} ${y}h18M${x} ${y - 9}v18`} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <span
              className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-xs font-medium leading-none text-[#0f4c6b]"
              style={{ left: `${((x1 + x2) / 2 / WIDTH) * 100}%`, top: `${(284 / DEPTH) * 100}%` }}
            >
              1.6 cm
            </span>
            <Label x={480} y={228}>{t.labels.trachea}</Label>
            <Label x={662} y={200}>{t.labels.lobe}</Label>
            <Label x={146} y={300} wide>{t.labels.cca}</Label>
            <Label x={51} y={252} wide>{t.labels.ijv}</Label>
            <Label x={672} y={318} wide>{t.labels.oesophagus}</Label>
          </div>
        </div>
        <div aria-hidden className="relative w-7 shrink-0 border-l border-[#24323b] font-mono text-[10px] leading-none text-[#24323b]">
          {Array.from({ length: 9 }, (_, i) => i / 2).map((cm) => (
            <span key={cm} className="absolute left-0 flex items-center" style={{ top: `${((cm * 100) / DEPTH) * 100}%` }}>
              <span className={`h-px bg-[#24323b] ${Number.isInteger(cm) ? "w-2" : "w-1"}`} />
              {Number.isInteger(cm) && cm > 0 && <span className="absolute left-3 -translate-y-px">{cm}</span>}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-2 break-keep text-xs leading-relaxed text-foreground/70">{t.caption}</p>
    </div>
  );
}
