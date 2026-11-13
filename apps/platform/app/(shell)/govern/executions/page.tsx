import { GovernanceConsolePage } from "@/components/governance/console-page";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ planId?: string | string[] }>;
}) {
  const { planId } = await searchParams;
  return <GovernanceConsolePage view="executions" initialPlanId={typeof planId === "string" && /^xpl_[\w-]{1,150}$/.test(planId) ? planId : undefined} />;
}
