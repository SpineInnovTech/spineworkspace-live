import type { Metadata } from "next";

import { TechnicalEscalationInsightPage } from "@/components/pages/technical-escalation-insight-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/insights/technical-escalation"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/insights/technical-escalation" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/insights/technical-escalation",
  },
};

export default function Page() {
  return <TechnicalEscalationInsightPage />;
}
