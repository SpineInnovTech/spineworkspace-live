import type { Metadata } from "next";
import { PricingStrategy } from "@/components/estate/pricing-strategy";

export const metadata: Metadata = {
  title: "Pricing Strategy — Pay for Flow, Not Connectors | SpineWorkspace",
  description:
    "Usage-based pricing for SpineWorkspace: connectors are free to connect, you pay for data flowing through pipelines. Pay-as-you-go, scaled by records and events.",
};

export default function PricingPage() {
  return <PricingStrategy />;
}
