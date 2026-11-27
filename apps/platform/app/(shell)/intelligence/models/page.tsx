import { ConsolePage } from "@/components/console/module-page";
import { ContractRoutesTable } from "@/components/developers/contract-routes-table";
import { OpenRouterConnect } from "@/components/intelligence/openrouter-connect";
import { readPublishedContract } from "@/lib/server/console/intelligence";

/**
 * Models & Providers — only what the intelligence worker publishes. Provider
 * inventory needs its own contract; this page shows the AI-tagged routes of
 * the published contract and nothing invented.
 */
export default async function ModelsPage() {
  const contract = await readPublishedContract();
  return (
    <ConsolePage route="/intelligence/models" description="Published model capabilities from /v1/contract.">
      <div className="mb-6">
        <OpenRouterConnect />
      </div>
      <ContractRoutesTable
        state={contract}
        filterTags={["ai", "intelligence", "models", "twin", "cognitive"]}
        emptyHint="The published contract has no model routes."
      />
    </ConsolePage>
  );
}
