import type { Metadata } from "next";

import { DemoPage } from "@/components/pages/demo-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/demo"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/demo" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/demo",
  },
};

export default function Page() {
  return <DemoPage />;
}
