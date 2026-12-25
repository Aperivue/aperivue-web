"use client";

import { LungReportProvider, useLungReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import SpecialCategorySection from "./sections/SpecialCategorySection";
import NoduleSidebar from "./sections/NoduleSidebar";
import NoduleDetailPanel from "./sections/NoduleDetailPanel";
import MediastinumSection from "./sections/MediastinumSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import ReportPreview from "./sections/ReportPreview";
import { generateLungReportText } from "./report/reportTextGenerator";
import ResultBar from "@/components/rads/ResultBar";
import { useRadsText } from "@/components/rads/useRadsText";

function ReportContent() {
  const t = useRadsText();
  const { state, scoredNodules, activeScored } = useLungReport();
  const result = activeScored.result;
  const showNoduleAssessment = !state.specialCategory;

  return (
    <div className="space-y-4">
      {/* Clinical Info */}
      <ClinicalInfoSection />

      {/* Pre-assessment (Cat 0/1) */}
      <SpecialCategorySection />

      {/* Nodules — split panel */}
      {showNoduleAssessment && (
        <section className="rounded-xl border border-border p-4">
          <h3 className="mb-3 text-sm font-semibold">{t("Nodule Assessment")}</h3>
          <div className="flex flex-col gap-4 md:flex-row">
            <NoduleSidebar />
            <div className="hidden w-px bg-border md:block" />
            <NoduleDetailPanel />
          </div>
        </section>
      )}

      {/* Mediastinum */}
      <MediastinumSection />

      {/* Other Findings */}
      <OtherFindingsSection />

      {/* Impression */}
      <ImpressionSection />

      {/* Report Preview */}
      <ReportPreview />
      <ResultBar
        slug="lungrads"
        state={state}
        itemLabel={state.nodules.length > 1 ? activeScored.nodule.label : undefined}
        category={result?.displayCategory}
        level={result ? t(result.level) : undefined}
        advice={result ? t(result.recommendation) : undefined}
        getReport={() => generateLungReportText(state, scoredNodules)}
      />
    </div>
  );
}

export default function LungRadsReportGenerator() {
  return (
    <LungReportProvider>
      <ReportContent />
    </LungReportProvider>
  );
}
