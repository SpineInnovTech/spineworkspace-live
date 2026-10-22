import type { Metadata } from "next";

import {
  EVALUATION_WORKFLOWS,
  EvaluationWorkflowPage,
} from "@/components/pages/evaluation-workflow-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/solutions/finance"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/solutions/finance" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/solutions/finance",
  },
};

export default function Page() {
  return <EvaluationWorkflowPage workflow={EVALUATION_WORKFLOWS.finance} />;
}
