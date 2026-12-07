import type { Metadata } from "next";
import { DeveloperPublicPage } from "@/components/pages/developer-public-page";
import { ROUTE_HERO } from "@/lib/route-content";

const path = "/developers/mcp";
const { title, description } = ROUTE_HERO[path];
export const metadata: Metadata = { title, description, alternates: { canonical: path } };

export default function Page() {
  return <DeveloperPublicPage path={path} />;
}
