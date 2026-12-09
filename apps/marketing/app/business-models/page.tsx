import type { Metadata } from "next";

import { RegistryPublicPage } from "@/components/pages/registry-public-page";
import { ROUTE_HERO } from "@/lib/route-content";

const path = "/business-models" as const;
const { title, description } = ROUTE_HERO[path];

export const metadata: Metadata = { title, description, alternates: { canonical: path } };

export default function Page() {
  return <RegistryPublicPage path={path} />;
}
