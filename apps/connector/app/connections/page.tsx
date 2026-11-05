import { headers } from "next/headers";

import { ConnectorSubpage } from "../../components/subpage";
import { ConnectionsBoard } from "../../components/connections-board";
import { StateNotice } from "../../components/state-notice";
import { fetchConnections, resolveIdentity } from "../../lib/server/marketplace";

export const dynamic = "force-dynamic";

export default async function ConnectionsPage() {
  const requestHeaders = await headers();
  const identity = resolveIdentity(requestHeaders);

  if (!identity) {
    return (
      <ConnectorSubpage
        active="connections"
        title="Connections"
        description="Connections owned by your workspace, with the four independent facts that decide what they can actually do."
      >
        <StateNotice
          kind="unauthenticated"
          title="No verified session"
          reason="This surface reads connection state for a specific tenant and actor. Open it from the platform shell so the verified session headers are present. No sample connections are shown."
        />
      </ConnectorSubpage>
    );
  }

  const result = await fetchConnections(identity);

  return (
    <ConnectorSubpage
      active="connections"
      title="Connections"
      description="Connections owned by your workspace, with the four independent facts that decide what they can actually do."
    >
      {identity.developmentOverride ? (
        <StateNotice
          kind="not-configured"
          title="Development identity override active"
          reason={`Reading as tenant ${identity.tenantId} / actor ${identity.actorId} from local environment configuration. This override is refused in production.`}
        />
      ) : null}

      {result.status === "not-configured" ? (
        <StateNotice
          kind="not-configured"
          title="Marketplace service not configured"
          reason={result.reason}
        />
      ) : null}

      {result.status === "unavailable" ? (
        <StateNotice
          kind="unavailable"
          title="Connection state could not be read"
          reason={`${result.reason}. Nothing is shown rather than a stale or invented list.`}
        />
      ) : null}

      {result.status === "ok" ? (
        result.data.length === 0 ? (
          <StateNotice
            kind="not-configured"
            title="No connections yet"
            reason="This tenant has no connector connections. Connect one from the marketplace to create a real authorization, grant, and capability route."
          />
        ) : (
          <ConnectionsBoard initial={result.data} />
        )
      ) : null}
    </ConnectorSubpage>
  );
}
