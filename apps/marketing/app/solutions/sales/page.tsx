import type { Metadata } from "next";

import {
  EVALUATION_WORKFLOWS,
  EvaluationWorkflowPage,
} from "@/components/pages/evaluation-workflow-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/solutions/sales"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/solutions/sales" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/solutions/sales",
  },
};

export default function Page() {
  return <EvaluationWorkflowPage workflow={EVALUATION_WORKFLOWS.sales} />;
}
