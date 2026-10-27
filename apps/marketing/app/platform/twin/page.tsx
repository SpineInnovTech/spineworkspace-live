import type { Metadata } from "next";

import { TwinPage } from "@/components/pages/twin-page";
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
  return <TwinPage />;
}
