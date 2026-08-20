import { Metadata } from "next";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { SpineSelfOrganizingLanding } from "@/components/spine-self-organizing-landing";
import { ContinuityHome } from "@/components/continuity-home/continuity-home";

export const metadata: Metadata = {
  title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category} | ${MARKETING_POSITIONING.companyName}`,
  description: MARKETING_POSITIONING.summary,
  openGraph: {
    title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category}`,
    description: MARKETING_POSITIONING.summary,
  },
};

export default function Home() {
  return (
    <>
      <SpineSelfOrganizingLanding />
      <ContinuityHome />
    </>
  );
}
