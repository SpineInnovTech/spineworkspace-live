import { notFound } from "next/navigation";
import { OAuthCallbackRoute } from "../../../_components/route-views";

const PROVIDERS = [
  "gmail",
  "github",
  "hubspot",
  "notion",
  "salesforce",
  "slack",
  "stripe",
] as const;

export function generateStaticParams() {
  return PROVIDERS.map((provider) => ({ provider }));
}

export default async function Page({ params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!PROVIDERS.includes(provider as (typeof PROVIDERS)[number])) notFound();
  return <OAuthCallbackRoute />;
}
