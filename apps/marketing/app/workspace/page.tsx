import type { Metadata } from "next";

import { LaunchWorkspace } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/workspace"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/workspace" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/workspace",
  },
};

export default function Page() {
  return <LaunchWorkspace />;
}
