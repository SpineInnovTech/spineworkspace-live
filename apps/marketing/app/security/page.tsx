import type { Metadata } from "next";

import { SecurityPage } from "@/components/pages/security-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/security"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/security" },
};

export default function Page() {
  return <SecurityPage />;
}
