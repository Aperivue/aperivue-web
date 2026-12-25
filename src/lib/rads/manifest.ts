import type { MetadataRoute } from "next";
import { RADS_REGISTRY } from "./registry";

/** Web app manifest for the RADS calculators in one language. */
export function radsManifest(lang: string): MetadataRoute.Manifest {
  const root = `/${lang}/rads`;
  return {
    id: root,
    name: "Aperivue RADS",
    short_name: "RADS",
    description:
      lang === "ko"
        ? "RADS 점수 계산과 구조화 판독문 생성. 교육·연구용이며 의료기기가 아닙니다."
        : "RADS scoring and structured reports. For education and research; not a medical device.",
    lang,
    start_url: root,
    scope: root,
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#f8fafc",
    icons: [
      { src: "/rads-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/rads-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/rads-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: RADS_REGISTRY.map((r) => ({ name: r.name, url: `${root}/${r.slug}` })),
  };
}
