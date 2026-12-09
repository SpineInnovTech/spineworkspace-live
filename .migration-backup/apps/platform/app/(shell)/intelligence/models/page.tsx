import { ConsolePage } from "@/components/console/module-page";
import { ContractRoutesTable } from "@/components/developers/contract-routes-table";
import { readPublishedContract } from "@/lib/server/console/intelligence";

/**
 * Models & Providers — only what the intelligence worker publishes. Provider
 * inventory needs its own contract; this page shows the AI-tagged routes of
 * the published contract and nothing invented.
 */
export default async function ModelsPage() {
  const contract = await readPublishedContract();
  return (
    <ConsolePage
      route="/intelligence/models"
      title="Models & Routing"
      description="Admitted models, primary/fallback rules, budgets and source windows. Admitted is distinct from runnable."
    >
      <div data-uxpilot-frame="PLT-AIH-001">
        <ContractRoutesTable
          state={contract}
          filterTags={["ai", "intelligence", "models", "twin", "cognitive"]}
          emptyHint="The published contract has no model routes."
        />
      </div>
    </ConsolePage>
  );
}
