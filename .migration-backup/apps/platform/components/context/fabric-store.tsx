"use client";

import { Banner } from "@spineworkspace/design-system/primitives";
import { StoreOverview, overviewFromContextGraph, type FabricOverviewResult } from "@spineworkspace/spine-fabric-ui";
import { useBoardScope } from "@/lib/board-scope-context";
import { useWorkspaceGraph } from "./entity-graph";

function FabricStoreSession({ scope }: { scope: string }) {
  const read = useWorkspaceGraph(scope);
  let result: FabricOverviewResult;
  if (read.error) {
    result = read.error.message === "denied" ? { status: "denied" } : {
      status: "unavailable", endpoint: "/api/v1/context-graph",
      detail: read.error.message === "signed_out" ? "session no longer verified" : "workspace evidence unavailable",
    };
  } else if (read.data) {
    result = { status: "ready", overview: overviewFromContextGraph(read.data, read.data.scope) };
  } else {
    result = { status: "loading" };
  }
  return <StoreOverview basePath="/fabric" result={result} refreshing={read.isValidating}
    onRefresh={() => void read.mutate().catch(() => undefined)} />;
}

export function FabricStore() {
  const scope = useBoardScope();
  return scope ? <FabricStoreSession key={scope} scope={scope} /> :
    <Banner variant="warning" title="Workspace required">A verified workspace is required to read Fabric evidence.</Banner>;
}
