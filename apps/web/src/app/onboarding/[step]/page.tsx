import { notFound } from "next/navigation";
import { OnboardingRoute } from "../../_components/route-views";

const STEPS = ["profile", "workspace", "complete"] as const;

export function generateStaticParams() {
  return STEPS.map((step) => ({ step }));
}

export default async function Page({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params;
  if (!STEPS.includes(step as (typeof STEPS)[number])) notFound();
  return <OnboardingRoute />;
}
