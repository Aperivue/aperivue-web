import { notFound } from "next/navigation";
import Header from "@/components/Header";
import RadsTabs from "@/components/RadsTabs";
import RadsFooter from "@/components/RadsFooter";
import { RADS_REGISTRY } from "@/lib/rads/registry";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";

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
    <div className="overflow-x-hidden">
      <Header lang={lang} dict={dict} />
      <RadsTabs
        lang={lang}
        label={dict.nav.rads}
        tabs={[
          { slug: "", name: dict.nav.radsAll },
          ...RADS_REGISTRY.map(({ slug, name }) => ({ slug, name })),
        ]}
      />
      <main className="flex-1">{children}</main>
      <RadsFooter />
    </div>
  );
}
