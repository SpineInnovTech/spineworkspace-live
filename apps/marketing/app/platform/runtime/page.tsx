import type { Metadata } from "next";

import { RuntimePage } from "@/components/pages/runtime-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform/runtime"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform/runtime" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/platform/runtime",
  },
};

export default function Page() {
  return <RuntimePage />;
}
