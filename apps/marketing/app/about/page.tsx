import type { Metadata } from "next";

import { LaunchAbout } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/about"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/about",
  },
};

export default function Page() {
  return <LaunchAbout />;
}
