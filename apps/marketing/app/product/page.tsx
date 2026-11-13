import type { Metadata } from "next";

import { ProductOverviewPage } from "@/components/pages/product-overview-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/product"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/product" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/product",
  },
};

export default function Page() {
  return <ProductOverviewPage />;
}
