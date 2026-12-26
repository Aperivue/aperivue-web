import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RadsHeader from "@/components/RadsHeader";
import RadsFooter from "@/components/RadsFooter";
import { RADS_REGISTRY } from "@/lib/rads/registry";
import { siteNav } from "@/lib/nav";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";

/** Makes the calculators installable as their own app. See manifest.webmanifest/route.ts. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    manifest: `/${lang}/rads/manifest.webmanifest`,
    appleWebApp: { capable: true, title: "Aperivue RADS" },
  };
}

export default async function RadsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);

  return (
    <div className="overflow-x-clip">
      <RadsHeader
        lang={lang}
        label={dict.nav.rads}
        siteLabel={dict.nav.siteHome}
        siteLinks={siteNav(lang, dict.nav).filter((l) => l.href !== `/${lang}/rads`)}
        tabs={[
          { slug: "", name: dict.nav.radsAll },
          ...RADS_REGISTRY.map(({ slug, name }) => ({ slug, name })),
        ]}
      />
      <main className="flex-1">{children}</main>
      <RadsFooter lang={lang} dict={dict} />
    </div>
  );
}
