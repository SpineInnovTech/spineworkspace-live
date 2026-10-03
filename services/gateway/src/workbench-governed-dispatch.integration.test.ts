/**
 * Proves Workbench governed dispatch reaches the same Govern → Hermes chain
 * as services/conformance execution-chain.test.ts (in-process bindings).
 */

import { describe, expect, it } from "vitest";

import governRuntime from "../../govern/src/runtime";
import hermesApp from "../../hermes/src/index";
import connectorApp from "../../connector/src/routes/capability";

import {
  ACTOR,
  APPROVAL_SIGNING_SECRET,
  ChainDb,
  ProviderTransport,
  SALESFORCE_CONNECTION,
  SERVICE_SECRET,
  TENANT,
  WORKSPACE,
  executionContext,
} from "../../conformance/src/lib/chain-harness";

import { dispatchViaGovernedChain } from "./workbench-governed-dispatch";
import {
  parseHermesExecutePayload,
  verificationFromHermesPayload,
} from "./workbench-hermes-closure";

describe("workbench governed dispatch (in-process)", () => {
  it("prepares, approves, and executes crm.account.update via service bindings", async () => {
    const db = new ChainDb();
    db.seedConnection({ ...SALESFORCE_CONNECTION });

    const provider = new ProviderTransport();
    provider.seedRecord("001XK0042", { Id: "001XK0042", Industry: "Legacy" });

    const governEnv = {
      DB: db,
      CONNECTIONS_DB: db,
      ENVIRONMENT: "test",
      SERVICE_SECRET,
      APPROVAL_SIGNING_SECRET,
    };
    const govern = {
      fetch: (request: Request) =>
        governRuntime.fetch(request, governEnv as never, executionContext().ctx as never),
    };

    const connectorEnv = {
      EDGE_DB: db,
      LOADER: provider.fetch,
      SERVICE_SECRET,
      ENVIRONMENT: "test",
    };
    const connector = {
      fetch: (request: Request) =>
        connectorApp.fetch(request, connectorEnv as never, executionContext().ctx as never),
    };

    const hermesEnv = {
      GOVERN: govern,
      CONNECTOR: connector,
      SERVICE_SECRET,
      APPROVAL_SIGNING_SECRET,
      EXECUTION_META: { get: async () => null, put: async () => {} },
    };
    const hermes = {
      fetch: (request: Request) =>
        hermesApp.fetch(request, hermesEnv as never, executionContext().ctx as never),
    };

    const result = await dispatchViaGovernedChain(
      { GOVERN: govern, HERMES: hermes, SERVICE_SECRET },
      {
        actor: { tenantId: TENANT, userId: ACTOR, role: "Manager" },
        execution: {
          capabilityId: "salesforce.account.update",
          activeContext: { entityType: "account", entityId: "ent_account_88" },
          request: { data: { Industry: "Renewal" } },
        },
        correlationId: "wcp-governed-int",
        origin: "workbench",
        salesforceAccountRef: "001XK0042",
        semanticCapabilityId: "crm.account.update",
        workspaceId: WORKSPACE,
      }
    );

    expect(result.state).toBe("healthy");
    expect(result.reconciliation).toMatchObject({ state: "reconciled" });
    expect(provider.dispatches).toHaveLength(1);

    const hermesPayload = parseHermesExecutePayload(result);
    expect(hermesPayload?.reconciliation?.state).toBe("reconciled");
    expect(
      verificationFromHermesPayload(hermesPayload!, "2026-10-03T00:00:00.000Z").state
    ).toBe("reconciled");
  });
});
