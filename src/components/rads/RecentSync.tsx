"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { knownRecent, RECENT_ATTRIBUTE, RECENT_KEY } from "@/lib/rads/recent";
import { readStored } from "./workspace/useStored";

/**
 * Does the work of the head script again when the page changes without a full load. The list is not
 * refreshed in between: links must not move while someone fills in a calculator.
 */
export default function RecentSync({ slugs }: { slugs: string[] }) {
  const pathname = usePathname();
  useLayoutEffect(() => {
    const shown = knownRecent(readStored(RECENT_KEY), slugs);
    if (shown) document.documentElement.setAttribute(RECENT_ATTRIBUTE, shown);
    else document.documentElement.removeAttribute(RECENT_ATTRIBUTE);
  }, [pathname, slugs]);
  return null;
}
