import type { Metadata } from "next";

import { LaunchTwin } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform/twin"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform/twin" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/platform/twin",
  },
};

export default function Page() {
  return <LaunchTwin />;
}
