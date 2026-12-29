"use client";

import type { ReactNode } from "react";
import { ReportProvider, useReport } from "./report/ReportContext";
import { ACR_FEATURES, isAcrSpongiform, type TiradsSystem } from "@/lib/rads/tirads";
import { toTiradsInputs } from "@/lib/rads/tiradsCompare";
import { firstItem } from "@/lib/rads/reportLine";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsText } from "@/components/rads/useRadsText";
import PickedCriteria, { type CriteriaBySystem } from "@/components/rads/PickedCriteria";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import GlandAssessmentSection from "./sections/GlandAssessmentSection";
import LymphNodeSection from "./sections/LymphNodeSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import { EU_WHY, LOCATIONS, NOT_TALLER, noduleRows } from "./sections/noduleRows";
import { generateAutoImpression, generateReportText } from "./report/reportTextGenerator";
import type { ReportNodule, ScoredNodule } from "./report/types";

const SYSTEMS = [
  { value: "ktirads", label: "K-TIRADS", desc: "2021" },
  { value: "acr", label: "ACR TI-RADS", desc: "2017" },
  { value: "eutirads", label: "EU-TIRADS", desc: "2017" },
];

function ReportContent() {
  const t = useRadsText();
  const checkSize = useSizeCheck("cm", 10);
  const { state, dispatch, form, activeNodule, scoredNodules, activeScored } = useReport();
  const id = activeNodule.id;
  const update = (payload: Partial<ReportNodule>) => dispatch({ type: "UPDATE_NODULE", id, payload });

  return (
    <RadsWorkspace
      slug="tirads"
      form={form}
      modes={[{
        label: "Guideline", options: SYSTEMS, value: state.system,
        onChange: (system) => form.setSettings({ system: system as TiradsSystem }),
      }]}
      items={scoredNodules.map(({ nodule, maxDiameter, result }) => ({
        id: nodule.id,
        title: [LOCATIONS.find((l) => l.value === nodule.location)?.label, maxDiameter && `${maxDiameter} cm`]
          .filter(Boolean).join(", ") || nodule.label,
        category: result?.category,
        error: checkSize(nodule.size).error,
      }))}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_NODULE", id: next })}
      addLabel="+ Add Nodule"
      onAdd={() => dispatch({ type: "ADD_NODULE" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_NODULE", id })}
      onRemove={() => dispatch({ type: "REMOVE_NODULE", id })}
      name={{ value: activeNodule.label, onChange: (label) => update({ label }) }}
      rows={noduleRows(activeNodule, state.system, update, checkSize(activeNodule.size))}
      result={resultView(activeScored, t)}
      aside={<OtherSystems scored={activeScored} system={state.system} />}
      reports={{
        line: activeScored.result ? firstItem(generateAutoImpression(state, [activeScored])) : "",
        impression: state.impressionOverride ?? generateAutoImpression(state, scoredNodules),
        full: generateReportText(state, scoredNodules),
      }}
    >
      <ClinicalInfoSection />
      <GlandAssessmentSection />
      <LymphNodeSection />
      <OtherFindingsSection />
      <ImpressionSection />
    </RadsWorkspace>
  );
}

function resultView({ nodule, result, extensionAdvice, lymphNodeAdvice }: ScoredNodule, t: (s: string) => string): RadsResultView | null {
  if (!result) return null;
  const { category, level, risk, fna, followUp } = result;
  const inputs = toTiradsInputs(nodule.findings);
  let why: RadsResultView["why"];
  if ("totalPoints" in result) {
    // Only the composition counts here, and for a pure cyst it is the only finding that was entered.
    const settled = isAcrSpongiform(inputs.acr) || nodule.findings.composition === "cyst";
    why = [
      ...ACR_FEATURES.flatMap((feature, i) =>
        settled && i > 0 ? [] : inputs.acr[i].map((o) => ({
          label: feature.name === "Shape" && nodule.findings.shape === "other_non_oval" ? NOT_TALLER : feature.options[o].label, value: `${feature.options[o].points}${t("pt")}`,
        })),
      ),
      { label: "Total", value: `${result.totalPoints}${t("pt")}` },
    ];
  } else if ("pattern" in result) {
    why = result.pattern;
  } else if (inputs.eutirads) {
    const { composition, highRisk } = inputs.eutirads;
    const benign = composition === "cystic" || composition === "spongiform";
    why = EU_WHY[highRisk && !benign ? "markedly_hypo" : composition];
  }
  return { category, level, risk, advice: [fna, followUp, extensionAdvice, lymphNodeAdvice].filter(Boolean), why };
}

/** The category of the same nodule in the two systems that are not in use. */
function OtherSystems({ scored, system }: { scored: ScoredNodule; system: TiradsSystem }) {
  const others = SYSTEMS.filter((s) => s.value !== system).flatMap((s) => {
    const result = scored.allResults[s.value as TiradsSystem];
    return result ? [{ name: s.label, category: result.category.replace(/^.*TIRADS /, "") }] : [];
  });
  if (others.length === 0) return null;
  return (
    <p className="flex flex-wrap gap-x-4 text-sm text-foreground/80">
      {others.map((o) => (
        <span key={o.name}>{o.name} <strong className="font-semibold text-foreground">{o.category}</strong></span>
      ))}
    </p>
  );
}

function Criteria(props: CriteriaBySystem<TiradsSystem>) {
  return <PickedCriteria picked={useReport().state.system} {...props} />;
}

export default function ThyroidReportGenerator({
  lang,
  children,
  ...criteria
}: {
  lang: "en" | "ko";
  /** Stands between the calculator and the criteria. */
  children?: ReactNode;
} & CriteriaBySystem<TiradsSystem>) {
  return (
    <ReportProvider lang={lang}>
      <ReportContent />
      {children}
      <Criteria {...criteria} />
    </ReportProvider>
  );
}
