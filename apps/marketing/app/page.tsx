import { Metadata } from "next";
import { Atkinson_Hyperlegible, Fraunces } from "next/font/google";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { AccountBrief } from "@/components/account-brief";
import "@/components/account-brief.css";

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
  title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category} | ${MARKETING_POSITIONING.companyName}`,
  description: MARKETING_POSITIONING.summary,
  openGraph: {
    title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category}`,
    description: MARKETING_POSITIONING.summary,
  },
};

export default function Home() {
  return <AccountBrief fontClassName={`${briefDisplay.variable} ${briefText.variable}`} />;
}
