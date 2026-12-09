import type { Metadata } from "next";

import { LaunchPricing } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/pricing"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/pricing",
  },
};

export default function Page() {
  return <LaunchPricing />;
}
