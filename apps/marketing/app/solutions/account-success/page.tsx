import type { Metadata } from "next";

import { AccountSuccessPage } from "@/components/pages/account-success-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/solutions/account-success"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/solutions/account-success" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/solutions/account-success",
  },
};

export default function Page() {
  return <AccountSuccessPage />;
}
