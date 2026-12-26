import { RADS_LISTING } from "@/lib/rads/listing";

const NOTE = {
  en: "The figure is a drawing, not a patient image.",
  ko: "그림은 모식도이며 환자 영상이 아닙니다.",
};

/** Heading of a calculator page, with the drawing of the organ it covers. */
export default function RadsPageHeader({
  slug,
  lang,
  title,
  subtitle,
  children,
}: {
  slug: string;
  lang: "en" | "ko";
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  const { organ, version } = RADS_LISTING[slug];
  return (
    <header className="mb-8 border-b border-border pb-6">
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
        <div>
          <h1 className="break-keep text-2xl font-semibold leading-snug tracking-tight md:text-3xl">{title}</h1>
          <p className="mt-3 break-keep text-sm leading-relaxed text-foreground/80">{subtitle}</p>
          {children}
          <p className="mt-4 text-xs text-foreground/70">
            {lang === "ko" ? `${organ.ko} 판독용 계산기` : organ.en}, <span className="font-mono">{version}</span>
          </p>
        </div>
        <div className="flex items-end gap-4 sm:block">
          {/* The paper stays white in the dark theme, like a printed plate. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG gains nothing from next/image */}
          <img
            src={`/figures/${slug}.svg`}
            alt=""
            width={240}
            height={180}
            className="h-auto w-28 shrink-0 border border-border bg-white sm:w-full"
          />
          <p className="break-keep text-xs leading-relaxed text-foreground/70 sm:mt-2">
            {NOTE[lang]}
          </p>
        </div>
      </div>
    </header>
  );
}
