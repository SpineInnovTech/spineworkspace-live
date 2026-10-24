import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { AccountReviewInsightPage } from "@/components/pages/account-review-insight-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/insights/account-review"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/insights/account-review" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/insights/account-review",
  },
};

export default function Page() {
  return <AccountReviewInsightPage />;
}
