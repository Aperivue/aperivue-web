import Link from "next/link";
import { siteNav, type NavLabels } from "@/lib/nav";
import { SOCIAL_LINKS, externalProps } from "@/lib/social";

interface RadsFooterDict {
  nav: NavLabels;
  footer: { privacy: string; radsDisclaimerLabel: string; radsDisclaimer: string };
}

export default function RadsFooter({ lang, dict }: { lang: string; dict: RadsFooterDict }) {
  return (
    <footer className="mt-auto border-t border-border bg-muted py-8">
      <div className="mx-auto max-w-6xl space-y-6 px-6 break-keep text-xs leading-relaxed text-foreground/80">
        <p className="max-w-4xl">
          <strong>{dict.footer.radsDisclaimerLabel}</strong> {dict.footer.radsDisclaimer}
        </p>

        <div className="flex flex-wrap justify-between gap-x-10 gap-y-4 border-t border-border pt-6">
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {siteNav(lang, dict.nav).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-primary hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`/${lang}/privacy`} className="hover:text-primary hover:underline">
                {dict.footer.privacy}
              </Link>
            </li>
          </ul>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {SOCIAL_LINKS.filter((l) => l.label !== "Email").map((l) => (
              <li key={l.label}>
                <a href={l.href} {...externalProps} className="hover:text-primary hover:underline">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p>&copy; {new Date().getFullYear()} Aperivue. All rights reserved.</p>
      </div>
    </footer>
  );
}
