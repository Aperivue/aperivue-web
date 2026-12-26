"use client";

import { useMemo, useState } from "react";
import { useLungReport } from "../report/ReportContext";
import { generateLungReportText } from "../report/reportTextGenerator";
import { trackRadsReportCopied } from "@/lib/analytics";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function ReportPreview() {
  const t = useRadsText();
  const { state, scoredNodules } = useLungReport();
  const [copied, setCopied] = useState(false);

  const reportText = useMemo(
    () => generateLungReportText(state, scoredNodules),
    [state, scoredNodules],
  );

  const handleCopy = async () => {
    await navigator.clipboard.writeText(reportText);
    trackRadsReportCopied("lungrads");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <CollapsibleSection title={t("Report Preview")} defaultOpen={true}>
      <pre className="max-h-[400px] overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-muted p-4 text-xs font-mono leading-relaxed text-foreground/80">
        {reportText || t("Complete the nodule assessment, or select a category 0 or 1 finding, to generate the report.")}
      </pre>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!reportText}
          className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            copied
              ? "bg-green-600 text-white"
              : "bg-primary text-white hover:bg-primary-dark"
          }`}
        >
          {copied ? t("Copied!") : t("Copy Full Report")}
        </button>
      </div>
    </CollapsibleSection>
  );
}
