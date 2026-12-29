import OrganIcon from "@/components/rads/OrganIcon";
import { radsListing, type RadsListing } from "@/lib/rads/listing";

/** Heading of a calculator page, with the icon of the organ it covers. */
export default function RadsPageHeader({
  slug,
  lang,
  title,
  subtitle,
  covers = radsListing(slug, lang),
  children,
}: {
  slug: string;
  lang: "en" | "ko";
  title: string;
  subtitle: string;
  /** Exam and guideline version, for a page that covers others than the main page of its calculator. */
  covers?: Pick<RadsListing, "organ" | "version">;
  children?: React.ReactNode;
}) {
  const { organ, version } = covers;
  return (
    <header className="mb-4 border-b border-border pb-3 sm:mb-5 sm:pb-4">
      <div className="flex items-start gap-4 sm:gap-6">
        <OrganIcon slug={slug} className="h-14 w-14 shrink-0 sm:h-20 sm:w-20" />
        <div className="min-w-0">
          <h1 className="break-keep text-2xl font-semibold leading-snug tracking-tight md:text-3xl">{title}</h1>
          <p className="mt-1 text-xs leading-relaxed text-foreground/70">
            {lang === "ko" ? `${organ.ko} 판독용 계산기` : organ.en}, <span className="font-mono">{version}</span>
          </p>
          {/* On a phone the first input comes before the description. */}
          <p className="mt-2 hidden break-keep text-sm leading-relaxed text-foreground/80 sm:block">{subtitle}</p>
          {children}
        </div>
      </div>
    </header>
  );
}
