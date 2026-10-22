import type { Metadata } from "next";

import { WorkbenchPage } from "@/components/pages/workbench-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform/workbench"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform/workbench" },
};

export default function Page() {
  return <WorkbenchPage />;
}
