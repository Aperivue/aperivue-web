import OrganIcon from "@/components/rads/OrganIcon";
import { RADS_LISTING } from "@/lib/rads/listing";

/** Heading of a calculator page, with the icon of the organ it covers. */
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
      <div className="flex items-start gap-4 sm:gap-7">
        <OrganIcon slug={slug} className="h-16 w-16 shrink-0 sm:h-28 sm:w-28" />
        <div className="min-w-0">
          <h1 className="break-keep text-2xl font-semibold leading-snug tracking-tight md:text-3xl">{title}</h1>
          <p className="mt-1 text-xs leading-relaxed text-foreground/70">
            {lang === "ko" ? `${organ.ko} 판독용 계산기` : organ.en}, <span className="font-mono">{version}</span>
          </p>
          <p className="mt-3 break-keep text-sm leading-relaxed text-foreground/80">{subtitle}</p>
          {children}
        </div>
      </div>
    </header>
  );
}
