import type { Metadata } from "next";

import { LaunchTechnicalAccountSuccess } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/workspace/technical-account-success"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/workspace/technical-account-success" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/workspace/technical-account-success",
  },
};

export default function Page() {
  return <LaunchTechnicalAccountSuccess />;
}
