import { Banner } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { ContractRoutesTable } from "@/components/developers/contract-routes-table";
import { readPublishedContract } from "@/lib/server/console/intelligence";

/**
 * API Reference — the intelligence worker's published contract, read live from
 * /v1/contract. The console does not maintain a second list of routes.
 */
export default async function ApiReferencePage() {
  const contract = await readPublishedContract();
  return (
    <ConsolePage route="/developers" description="Everything the platform exposes, from the route registry it serves.">
      <div className="flex flex-col gap-3">
        <Banner variant="info" title="Authentication">
          <span className="font-mono">x-api-key</span> (or{" "}
          <span className="font-mono">Authorization: Bearer</span>) binds a key to one tenant.{" "}
          <span className="font-mono">x-tenant-id</span> is a scope selector, never a credential —
          a mismatch returns 403.
        </Banner>
        <ContractRoutesTable state={contract} />
      </div>
    </ConsolePage>
  );
}
