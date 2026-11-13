import type { Metadata } from "next";

import { FeaturesPage } from "@/components/pages/features-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/features"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/features" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/features",
  },
};

export default function Page() {
  return <FeaturesPage />;
}
