import "server-only";

import artifact from "@/lib/generated/effective-config.json";
import { normalizeLane, readFabricArtifact, type FabricReadModel } from "@/lib/fabric-artifact";

/**
 * The lane this deployment actually runs in. Same resolution order the
 * platform URL bindings use, so the console never inspects a lane the
 * deployment is not bound to unless an operator asks for one explicitly.
 */
export function activeFabricLane(): string {
  return normalizeLane(process.env.SPINE_ENV ?? process.env.ENVIRONMENT ?? "test");
}

export function loadFabricReadModel(lane?: string | null): FabricReadModel {
  return readFabricArtifact(artifact, lane ?? activeFabricLane());
}

export async function loadFabricFromSearchParams(
  searchParams: Promise<{ lane?: string | string[] }>
): Promise<FabricReadModel> {
  const params = await searchParams;
  const raw = params?.lane;
  return loadFabricReadModel(Array.isArray(raw) ? raw[0] : raw);
}
