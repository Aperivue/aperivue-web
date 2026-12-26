import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import RadsPageInfo from "@/components/rads/RadsPageInfo";
import { hasLocale } from "../../../dictionaries";
import { SITE_AUTHOR, buildAlternates, buildBreadcrumb, ogUrl } from "@/lib/seo";
import { DATE_MODIFIED, LAST_REVIEWED, RADS_BY_SLUG, radsBreadcrumbItems } from "@/lib/rads/registry";
import { buildFaqJsonLd } from "@/lib/rads/pageCopy";
import TiradsCompare from "./TiradsCompare";

const PATH = "/rads/tirads/k-tirads";
const PUBLISHED = "2026-12-25";

const PAGE_TEXT = {
  en: {
    title: "K-TIRADS Calculator: Compare with ACR TI-RADS and EU-TIRADS",
    description:
      "Enter the ultrasound findings of a thyroid nodule once and see its 2021 K-TIRADS, ACR TI-RADS and EU-TIRADS categories and FNA size criteria side by side.",
    keywords: ["K-TIRADS", "K-TIRADS calculator", "2021 K-TIRADS", "ACR TI-RADS vs K-TIRADS", "EU-TIRADS", "thyroid nodule", "FNA criteria"],
    heading: "K-TIRADS Calculator, Side by Side with ACR and EU-TIRADS",
    intro: "Enter the findings once. The same nodule is scored in all three systems.",
    full: "For several nodules, lymph nodes and a full report, use the TI-RADS report generator",
    tableHeading: "K-TIRADS, ACR TI-RADS and EU-TIRADS compared",
    tableCaption: "From the 2021 K-TIRADS, ACR TI-RADS 2017 and EU-TIRADS 2017 guidelines. FNA sizes are maximum diameters.",
    item: "Item",
    rows: [
      ["Method", "Pattern: composition and echogenicity, then suspicious features", "Points added across five feature groups", "Pattern: echogenicity, then high-risk features"],
      ["Highest category", "K-TIRADS 5: risk >60%, FNA > 1.0 cm", "TR5: risk ≥20%, FNA ≥ 1.0 cm", "EU-TIRADS 5: risk 26–87%, FNA > 1.0 cm"],
      ["Category 4", "Risk 10–40%, FNA > 1.0–1.5 cm", "Risk 5–20%, FNA ≥ 1.5 cm", "Risk 6–17%, FNA > 1.5 cm"],
      ["Category 3", "Risk 3–10%, FNA > 2.0 cm", "Risk ~5%, FNA ≥ 2.5 cm", "Risk 2–4%, FNA > 2.0 cm"],
      ["Category 2", "Risk <3%, FNA not routinely indicated", "Risk ≤2%, no FNA", "Risk ~0%, FNA not indicated"],
      ["Marked hypoechogenicity", "Darker than or similar to the neck muscles", "Darker than the strap muscles (3 points)", "Darker than the strap muscles; category 5 on its own"],
      ["Hypoechoic nodule with a cystic part", "Category 3, or 4 with a suspicious feature", "Scored by points", "Category 4, or 5 with a high-risk feature"],
      ["Shape", "Taller-than-wide", "Taller-than-wide (3 points)", "Any non-oval shape"],
      ["Calcification", "Punctate echogenic foci", "Punctate 3, rim 2, macrocalcification 1", "Microcalcifications"],
      ["Follow-up interval without FNA", "Given for each category", "Given by size in TR3 to TR5", "Not given"],
    ],
    limitsHeading: "What this comparison leaves out",
    limits: [
      "Entirely calcified nodules, intracystic echogenic foci with comet-tail artifact, and extrathyroidal extension. The systems do not describe them in matching terms, so score them in the full calculator.",
      "Suspicious lymph nodes and clinical risk factors, which can change the decision to biopsy whatever the size.",
      "ACR and EU-TIRADS do not say how to classify a nodule similar to the neck muscles. The calculator treats it as hypoechoic, not as markedly hypoechoic.",
    ],
    faq: [
      { q: "What is K-TIRADS?", a: "K-TIRADS is the Korean Thyroid Imaging Reporting and Data System of the Korean Society of Thyroid Radiology. It sorts thyroid nodules into categories 1 to 5 by composition, echogenicity and three suspicious ultrasound features. The current version was published in 2021." },
      { q: "Why can one nodule get different categories?", a: "The systems define some findings differently and weigh them differently. For example, a mildly hypoechoic nodule with a cystic part and no suspicious feature is K-TIRADS 3 but EU-TIRADS 4." },
      { q: "Is this a medical device?", a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment." },
    ],
    disclaimerLabel: "Disclaimer",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    references: "References",
  },
  ko: {
    title: "K-TIRADS 계산기: ACR TI-RADS·EU-TIRADS 비교",
    description:
      "갑상선 결절 소견을 한 번만 입력하면 2021 K-TIRADS, ACR TI-RADS, EU-TIRADS 카테고리와 크기별 FNA 기준을 나란히 보여 줍니다. 무료이며 로그인이 필요 없습니다.",
    keywords: ["K-TIRADS", "K-TIRADS 계산기", "2021 K-TIRADS", "K-TIRADS FNA 기준", "ACR TI-RADS 비교", "EU-TIRADS", "갑상선 결절"],
    heading: "K-TIRADS 계산기 · ACR·EU 한눈에 비교",
    intro: "소견을 한 번만 입력하면 같은 결절을 세 체계로 함께 채점합니다.",
    full: "결절이 여러 개이거나 림프절과 전체 판독문이 필요하면 TI-RADS 판독문 생성기를 쓰세요",
    tableHeading: "K-TIRADS, ACR TI-RADS, EU-TIRADS 비교",
    tableCaption: "2021 K-TIRADS, ACR TI-RADS 2017, EU-TIRADS 2017 가이드라인 기준입니다. FNA 크기는 최대 직경입니다.",
    item: "항목",
    rows: [
      ["방식", "패턴: composition과 echogenicity를 먼저 보고 suspicious feature를 더함", "다섯 항목의 점수를 합산", "패턴: echogenicity를 먼저 보고 고위험 소견을 더함"],
      ["가장 높은 카테고리", "K-TIRADS 5: 위험도 >60%, FNA > 1.0 cm", "TR5: 위험도 ≥20%, FNA ≥ 1.0 cm", "EU-TIRADS 5: 위험도 26–87%, FNA > 1.0 cm"],
      ["카테고리 4", "위험도 10–40%, FNA > 1.0–1.5 cm", "위험도 5–20%, FNA ≥ 1.5 cm", "위험도 6–17%, FNA > 1.5 cm"],
      ["카테고리 3", "위험도 3–10%, FNA > 2.0 cm", "위험도 ~5%, FNA ≥ 2.5 cm", "위험도 2–4%, FNA > 2.0 cm"],
      ["카테고리 2", "위험도 <3%, FNA는 통상 권장되지 않음", "위험도 ≤2%, FNA 불필요", "위험도 약 0%, FNA 적응증 아님"],
      ["Marked hypoechogenicity", "Neck muscle보다 어둡거나 비슷함", "Strap muscle보다 어두움 (3점)", "Strap muscle보다 어두움. 이 소견만으로 카테고리 5"],
      ["Cystic 부분이 있는 hypoechoic 결절", "카테고리 3, suspicious feature가 있으면 4", "점수로 결정", "카테고리 4, 고위험 소견이 있으면 5"],
      ["Shape", "Taller-than-wide", "Taller-than-wide (3점)", "모든 non-oval shape"],
      ["Calcification", "Punctate echogenic foci", "Punctate 3점, rim 2점, macrocalcification 1점", "Microcalcification"],
      ["FNA를 하지 않을 때 추적 간격", "카테고리별로 제시", "TR3–TR5에서 크기별로 제시", "제시하지 않음"],
    ],
    limitsHeading: "이 비교에서 다루지 않는 것",
    limits: [
      "Entirely calcified nodule, comet-tail artifact를 동반한 intracystic echogenic foci, extrathyroidal extension. 세 체계의 용어가 서로 대응하지 않으므로 전체 계산기에서 체계별로 채점하세요.",
      "의심 림프절과 임상 위험 인자. 결절 크기와 관계없이 생검 결정을 바꿀 수 있습니다.",
      "ACR과 EU-TIRADS는 neck muscle과 비슷한 echogenicity를 어떻게 분류할지 적지 않았습니다. 이 계산기는 markedly hypoechoic이 아니라 hypoechoic으로 봅니다.",
    ],
    faq: [
      { q: "K-TIRADS란 무엇인가요?", a: "K-TIRADS는 대한갑상선영상의학회의 갑상선 영상 보고 데이터 시스템입니다. Composition, echogenicity, 세 가지 suspicious US feature로 갑상선 결절을 1부터 5까지 분류합니다. 현재 판은 2021년에 발표됐습니다." },
      { q: "같은 결절인데 카테고리가 왜 다른가요?", a: "체계마다 소견의 정의와 비중이 다릅니다. 예를 들어 suspicious feature가 없고 cystic 부분이 있는 mildly hypoechoic 결절은 K-TIRADS 3이지만 EU-TIRADS 4입니다." },
      { q: "의료기기인가요?", a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다." },
    ],
    disclaimerLabel: "면책 조항",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    references: "참고문헌",
  },
} as const;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const { title, description, keywords } = PAGE_TEXT[lang === "ko" ? "ko" : "en"];
  return { title, description, keywords: [...keywords], alternates: buildAlternates(lang, PATH) };
}

export default async function KTiradsPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const locale = lang as "en" | "ko";
  const t = PAGE_TEXT[locale];

  return (
    <div className="px-4 py-10 md:px-6 md:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: t.title,
          description: t.description,
          url: ogUrl(lang, PATH),
          inLanguage: locale,
          about: { "@type": "MedicalTest", name: "Thyroid ultrasound K-TIRADS risk stratification" },
          author: SITE_AUTHOR,
          reviewedBy: SITE_AUTHOR,
          lastReviewed: LAST_REVIEWED,
          datePublished: PUBLISHED,
          dateModified: DATE_MODIFIED,
          citation: RADS_BY_SLUG["tirads"].citation,
        }}
      />
      <JsonLd data={buildBreadcrumb(lang, [...radsBreadcrumbItems(lang, "tirads"), { name: "K-TIRADS", path: PATH }])} />

      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-accent-text">Aperivue RADS</p>
          <h1 className="mt-2 break-keep text-3xl font-bold tracking-tight md:text-4xl">{t.heading}</h1>
          <p className="mt-3 text-sm text-foreground/70">{t.intro}</p>
        </div>

        <TiradsCompare lang={locale} />

        <p className="mt-6 text-sm">
          <Link href={`/${lang}/rads/tirads`} className="font-medium text-primary hover:underline">
            {t.full} &rarr;
          </Link>
        </p>

        <section className="mt-10 rounded-xl border border-border p-5">
          <h2 className="text-lg font-semibold tracking-tight">{t.tableHeading}</h2>
          <p className="mt-1 text-xs text-foreground/70">{t.tableCaption}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-foreground/70">
                  {[t.item, "K-TIRADS 2021", "ACR TI-RADS 2017", "EU-TIRADS 2017"].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map(([item, ...cells]) => (
                  <tr key={item} className="break-keep border-b border-border/60 align-top">
                    <th scope="row" className="py-2 pr-4 font-semibold">{item}</th>
                    {cells.map((cell, i) => (
                      <td key={i} className="py-2 pr-4 text-foreground/80">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="mt-5 text-sm font-semibold">{t.limitsHeading}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/80">
            {t.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>

        <RadsPageInfo
          lang={lang}
          slug="tirads"
          app={{ name: "Aperivue K-TIRADS Calculator", path: PATH }}
          faq={buildFaqJsonLd(t.faq, locale)}
        />

        <footer className="mt-10 space-y-2 rounded-xl border border-border bg-muted p-4 text-xs leading-relaxed text-foreground/70">
          <p>
            <strong>{t.disclaimerLabel}:</strong> {t.disclaimer}
          </p>
          <p>
            <strong>{t.references}:</strong> K-TIRADS — Ha et al., Korean J Radiol 2021;22(12):2094-2123. ACR TI-RADS —
            Tessler et al., J Am Coll Radiol 2017;14(5):587-595. EU-TIRADS — Russ et al., Eur Thyroid J
            2017;6(5):225-237.
          </p>
        </footer>
      </div>
    </div>
  );
}
