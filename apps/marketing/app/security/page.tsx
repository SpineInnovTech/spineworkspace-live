import type { Metadata } from "next";

import { LaunchSecurityHeld } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/security"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/security" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/security",
  },
};

export default function Page() {
  return <LaunchSecurityHeld />;
}
