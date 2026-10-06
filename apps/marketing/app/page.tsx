import { Metadata } from "next";
import { Atkinson_Hyperlegible, Fraunces } from "next/font/google";
import { headers } from "next/headers";

import { LensAuthDoor } from "@/components/lens-auth-door";
import { WorkspaceLanding } from "@/components/workspace-landing";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { getLensFromHost } from "@/lib/workspace-lenses";

const briefDisplay = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ab-display",
});

const briefText = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-ab-text",
});

export const metadata: Metadata = {
  title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category}`,
  description: MARKETING_POSITIONING.summary,
  openGraph: {
    title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category}`,
    description: MARKETING_POSITIONING.summary,
  },
};

export default async function Home() {
  const host = (await headers()).get("host") ?? "";
  const lens = getLensFromHost(host);
  const fontClassName = `${briefDisplay.variable} ${briefText.variable}`;

  if (lens) {
    return <LensAuthDoor lens={lens} fontClassName={fontClassName} />;
  }

  return <WorkspaceLanding fontClassName={fontClassName} />;
}
