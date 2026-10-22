import type { Metadata } from "next";

import { FaqPage } from "@/components/pages/faq-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/faq"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/faq" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/faq",
  },
};

export default function Page() {
  return <FaqPage />;
}
