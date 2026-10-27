import type { Metadata } from "next";

import { PlatformOverviewPage } from "@/components/pages/platform-overview-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/platform",
  },
};

export default function Page() {
  return <PlatformOverviewPage />;
}
