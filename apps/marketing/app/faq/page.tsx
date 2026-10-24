import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { FaqPage } from "@/components/pages/faq-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/faq"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/faq" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/faq",
  },
};

export default function Page() {
  return <FaqPage />;
}
