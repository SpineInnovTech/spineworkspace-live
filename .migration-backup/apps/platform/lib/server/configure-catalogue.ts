import "server-only";

import { CANONICAL_OBJECT_INVENTORY } from "@spineworkspace/spine-schema";
import { PROVIDER_OBJECT_CLASS_MAP } from "@spineworkspace/connectors";
import type { CompiledPolicyCatalogue } from "@/lib/configure-evidence";
import type { FabricReadModel } from "@/lib/fabric-artifact";

/** Declarative package metadata only: no tenant records, provider calls or activation claims. */
export function canonicalSchemaCatalogue() {
  return Object.values(CANONICAL_OBJECT_INVENTORY).sort((a, b) =>
    a.object_type.localeCompare(b.object_type)
  );
}

export function providerClassifications() {
  return Object.entries(PROVIDER_OBJECT_CLASS_MAP)
    .flatMap(([provider, objects]) =>
      Object.entries(objects).map(([object, classification]) => ({
        provider,
        object,
        classification,
      }))
    )
    .sort((a, b) => `${a.provider}:${a.object}`.localeCompare(`${b.provider}:${b.object}`));
}

/** Do not send bootstrap, host lenses, deployment variables or internal parity metadata to this panel. */
export function compiledPolicyCatalogue(model: FabricReadModel): CompiledPolicyCatalogue {
  if (model.state !== "ready")
    return { state: "unavailable", availableLanes: model.availableLanes };
  return {
    state: "ready",
    lane: model.lane,
    compilerVersion: model.artifact.provenance.compilerVersion,
    effectiveConfigSha: model.artifact.provenance.effectiveConfigSha,
    envConfigSha: model.artifact.provenance.envConfigSha,
    policies: model.artifact.manifests
      .filter((item) => item.kind === "Policy")
      .map((policy) => ({
        id: policy.id,
        version: policy.version,
        owner: policy.owner,
        capabilityRefs: model.artifact.capabilityParity.rows
          .filter((row) => row.policyRef === policy.id || row.policyRef?.endsWith(`/${policy.id}`))
          .map((row) => row.capabilityId),
      })),
  };
}
