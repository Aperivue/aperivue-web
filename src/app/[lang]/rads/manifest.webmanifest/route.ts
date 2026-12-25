import { radsManifest } from "@/lib/rads/manifest";

// One manifest per language, scoped to the calculators, so the installed app is
// "Aperivue RADS" and opens in the reader's language. Not app/manifest.ts, which covers the whole site.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "ko" }];
}

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return new Response(JSON.stringify(radsManifest(lang)), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8" },
  });
}
