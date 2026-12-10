import type { Metadata } from "next";

import { LaunchAccountSuccess } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/workspace/account-success"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/workspace/account-success" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/workspace/account-success",
  },
};

export default function Page() {
  return <LaunchAccountSuccess />;
}
