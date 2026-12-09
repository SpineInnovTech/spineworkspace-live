import type { Metadata } from "next";

import { LaunchClaude } from "@/components/launch/launch-site";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/claude-and-chatgpt"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/claude-and-chatgpt" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/claude-and-chatgpt",
  },
};

export default function Page() {
  return <LaunchClaude />;
}
