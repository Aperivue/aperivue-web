"use client";

import { OradsReportProvider, useOradsReport } from "./report/ReportContext";
import SystemSelector from "./sections/SystemSelector";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import LesionSidebar from "./sections/LesionSidebar";
import LesionDetailPanel from "./sections/LesionDetailPanel";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import ReportPreview from "./sections/ReportPreview";
import { generateOradsReportText } from "./report/reportTextGenerator";
import ResultBar from "@/components/rads/ResultBar";
import { useRadsText } from "@/components/rads/useRadsText";

const INTRO = {
  en: "Calculator inputs are in English. Choose the imaging system, then complete the lexicon descriptors to generate a PACS-ready report.",
  ko: "영상 시스템을 선택한 뒤 항목을 채우면 PACS용 영문 판독문이 생성됩니다.",
} as const;

function ReportContent({ locale }: { locale: "en" | "ko" }) {
  const t = useRadsText();
  const { state, scoredLesions, activeScored } = useOradsReport();
  const result = activeScored.result;

  return (
    <div className="space-y-4">
      <p className="text-xs text-foreground/45">{INTRO[locale]}</p>

      <SystemSelector />

      <ClinicalInfoSection />

      <section className="rounded-xl border border-border p-4">
        <h3 className="mb-3 text-sm font-semibold">{t("Lesion Assessment")}</h3>
        <div className="flex flex-col gap-4 md:flex-row">
          <LesionSidebar />
          <div className="hidden w-px bg-border md:block" />
          <LesionDetailPanel />
        </div>
      </section>

      <OtherFindingsSection />
      <ImpressionSection />
      <ReportPreview />
      <ResultBar
        slug="orads"
        state={state}
        itemLabel={state.lesions.length > 1 ? activeScored.lesion.label : undefined}
        category={result?.category}
        level={result ? t(result.riskCategory) : undefined}
        advice={result ? t(result.management) : undefined}
        getReport={() => generateOradsReportText(state, scoredLesions)}
      />
    </div>
  );
}

export default function AdnexalReportGenerator({ locale }: { locale: "en" | "ko" }) {
  return (
    <OradsReportProvider>
      <ReportContent locale={locale} />
    </OradsReportProvider>
  );
}
