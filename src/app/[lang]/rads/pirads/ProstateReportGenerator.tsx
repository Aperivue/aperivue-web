"use client";

import { PiradsReportProvider, usePiradsReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import LesionSidebar from "./sections/LesionSidebar";
import LesionDetailPanel from "./sections/LesionDetailPanel";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import ReportPreview from "./sections/ReportPreview";
import { generatePiradsReportText } from "./report/reportTextGenerator";
import ResultBar from "@/components/rads/ResultBar";
import { useRadsText } from "@/components/rads/useRadsText";

const INTRO = {
  en: "Calculator inputs are in English. Complete the fields below to generate a PACS-ready report.",
  ko: "아래 항목을 채우면 PACS용 영문 판독문이 생성됩니다.",
} as const;

function ReportContent({ locale }: { locale: "en" | "ko" }) {
  const t = useRadsText();
  const { state, scoredLesions, activeScored } = usePiradsReport();
  const result = activeScored.result;

  return (
    <div className="space-y-4">
      <p className="text-xs text-foreground/45">{INTRO[locale]}</p>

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
        slug="pirads"
        state={state}
        itemLabel={state.lesions.length > 1 ? activeScored.lesion.label : undefined}
        category={result?.category}
        advice={result ? t(result.risk) : undefined}
        getReport={() => generatePiradsReportText(state, scoredLesions)}
      />
    </div>
  );
}

export default function ProstateReportGenerator({ locale }: { locale: "en" | "ko" }) {
  return (
    <PiradsReportProvider>
      <ReportContent locale={locale} />
    </PiradsReportProvider>
  );
}
