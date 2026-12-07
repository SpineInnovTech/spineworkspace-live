import type { Metadata } from "next";

import { SolutionsOverviewPage } from "@/components/pages/solutions-overview-page";
const title = "Solutions by technology, outcome and domain — Spine Workspace";
const description = "Explore solutions for integration, analytics, data, enterprise AI, automation, continuity and all 13 business domains.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/solutions" },
  openGraph: {
    title,
    description,
    url: "/solutions",
  },
};

export default function Page() {
  return <SolutionsOverviewPage />;
}
