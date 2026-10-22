import type { Metadata } from "next";

import { TechnicalAccountSuccessPage } from "@/components/pages/technical-account-success-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/solutions/technical-account-success"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/solutions/technical-account-success" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/solutions/technical-account-success",
  },
};

export default function Page() {
  return <TechnicalAccountSuccessPage />;
}
