import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Pool } from "pg";
import type { BoardActor, ConfigVersion } from "./types";

vi.mock("server-only", () => ({}));
vi.mock("../session", () => ({
  getGatewaySessionCredential: vi.fn(async () => "fixture-session"),
}));

import {
  activateVersion,
  createDraft,
  getVersion,
  hashPayload,
  listVersions,
  observeActive,
  previewImpact,
  rollbackTo,
  validateVersion,
} from "./config";
import * as audit from "./audit";
import { query, resetBoardStoreForTests } from "./db";
import { getGatewaySessionCredential } from "../session";

// Explicit opt-in local fixture only. Never inherit DATABASE_URL from a deployment.
const fixtureUrl = process.env.BOARD_TEST_DATABASE_URL;
if (fixtureUrl && !["localhost", "127.0.0.1", "::1"].includes(new URL(fixtureUrl).hostname)) {
  throw new Error(
    "Board lifecycle integration tests require an isolated localhost PostgreSQL fixture"
  );
}
const tenants: string[] = [];
let actor: BoardActor;
let payload: Record<string, unknown>;
let revision: string;
let receipt: { versionId: string; version: number; payloadHash: string } | null;
let failReadback: boolean;
let wrongScope: boolean;
let expectedAuthorization: string;
const ownerCalls: Array<{
  method: string;
  headers: Headers;
  body: Record<string, unknown> | null;
}> = [];

describe.skipIf(!fixtureUrl)(
  "Board lifecycle (real isolated PostgreSQL, fixture owner HTTP)",
  () => {
    beforeEach(() => {
      vi.stubEnv("DATABASE_URL", fixtureUrl!);
      vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture.invalid");
      actor = {
        userId: "fixture-admin",
        tenantId: `config-fixture-${crypto.randomUUID()}`,
        workspaceId: "workspace-fixture",
        role: "admin",
        profile: "admin",
        via: "session",
        permissions: ["board.read", "board.configure", "board.activate"],
        policyVersion: "fixture.v1",
        traceId: crypto.randomUUID(),
      };
      tenants.push(actor.tenantId);
      payload = { workspace: { name: "Before" } };
      revision = hashPayload({ initial: actor.tenantId });
      receipt = null;
      failReadback = false;
      wrongScope = false;
      expectedAuthorization = "Bearer fixture-session";
      vi.mocked(getGatewaySessionCredential).mockResolvedValue("fixture-session");
      ownerCalls.length = 0;
      vi.stubGlobal(
        "fetch",
        vi.fn(async (url: string, init: RequestInit) => {
          const method = init.method ?? "GET";
          const body =
            typeof init.body === "string"
              ? (JSON.parse(init.body) as Record<string, unknown>)
              : null;
          ownerCalls.push({ method, headers: new Headers(init.headers), body });
          expect(url).toContain(
            `/tenants/${actor.tenantId}/workspaces/${actor.workspaceId}/configuration/`
          );
          expect(new Headers(init.headers).get("authorization")).toBe(expectedAuthorization);
          expect(new Headers(init.headers).get("x-user-id")).toBe(actor.userId);
          expect(new Headers(init.headers).get("x-tenant-id")).toBe(actor.tenantId);
          expect(init.redirect).toBe("error");
          const scope = {
            tenantId: wrongScope ? "foreign-tenant" : actor.tenantId,
            workspaceId: actor.workspaceId,
            source: "tenants.workspace",
          };
          if (method === "POST") {
            if (receipt?.versionId !== body?.versionId && body?.expectedRevision !== revision)
              return Response.json({ error: "stale revision" }, { status: 409 });
            receipt = {
              versionId: String(body?.versionId),
              version: Number(body?.version),
              payloadHash: String(body?.payloadHash),
            };
            payload = body?.payload as Record<string, unknown>;
            revision = hashPayload(receipt);
            return Response.json({
              ...scope,
              applied: true,
              configuration: receipt,
              payloadHash: receipt.payloadHash,
            });
          }
          if (failReadback) return Response.json({ error: "unavailable" }, { status: 503 });
          return Response.json({
            ...scope,
            configuration: receipt,
            payload,
            payloadHash: hashPayload(payload),
            revision,
            observedAt: new Date().toISOString(),
            state: receipt
              ? receipt.payloadHash === hashPayload(payload)
                ? "verified"
                : "drifted"
              : "unmanaged",
          });
        })
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });
    afterAll(async () => {
      if (fixtureUrl) {
        const pool = new Pool({ connectionString: fixtureUrl });
        for (const tenantId of tenants) {
          await pool.query("DELETE FROM platform_board.audit_events WHERE tenant_id = $1", [
            tenantId,
          ]);
          await pool.query("DELETE FROM platform_board.config_versions WHERE tenant_id = $1", [
            tenantId,
          ]);
        }
        await pool.end();
      }
      vi.unstubAllEnvs();
      resetBoardStoreForTests();
    });

    async function validated(name: string): Promise<ConfigVersion> {
      const draft = await createDraft(actor, { workspace: { name } });
      return (await validateVersion(actor, draft.id)).version;
    }
    async function approval(version: ConfigVersion) {
      const preview = await previewImpact(actor, version.id);
      expect(preview.blockers).toEqual([]);
      return {
        payloadHash: preview.payloadHash,
        expectedActiveVersionId: preview.activeVersionId,
        expectedRuntimeRevision: preview.runtimeRevision!,
      };
    }
    async function apply(version: ConfigVersion) {
      return activateVersion(actor, version.id, await approval(version));
    }

    it("separates draft, validation, apply and independent readback with durable audit", async () => {
      const version = await validated("Changed");
      expect(version.status).toBe("validated");
      expect((await apply(version)).version.status).toBe("active");
      expect((await getVersion(actor, version.id))?.observation).toBeNull();
      expect((await observeActive(actor)).version?.status).toBe("observed");
      const events = await audit.listAuditForTarget(actor, "config_version", version.id);
      expect(events.map((event) => event.action)).toEqual(
        expect.arrayContaining([
          "configuration.draft.create",
          "configuration.validate",
          "configuration.activate",
          "configuration.observe",
        ])
      );
    });

    it("serializes version allocation and permits only one apply from the same baseline", async () => {
      const drafts = await Promise.all([
        createDraft(actor, { workspace: { name: "One" } }),
        createDraft(actor, { workspace: { name: "Two" } }),
      ]);
      expect(drafts.map((draft) => draft.version).sort()).toEqual([1, 2]);
      const versions = await Promise.all(drafts.map((draft) => validateVersion(actor, draft.id)));
      const inputs = await Promise.all(versions.map((value) => approval(value.version)));
      const results = await Promise.allSettled(
        versions.map((value, index) => activateVersion(actor, value.version.id, inputs[index]))
      );
      expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
      expect(
        (await listVersions(actor)).filter((version) => version.status === "active")
      ).toHaveLength(1);
      expect(ownerCalls.filter((call) => call.method === "POST")).toHaveLength(1);
    });

    it("forwards an already verified bearer session without requiring a cookie", async () => {
      vi.mocked(getGatewaySessionCredential).mockResolvedValue(null);
      expectedAuthorization = "Bearer fixture-verified-bearer";
      const request = new Request("https://console.fixture.invalid/api/v1/board", {
        headers: { authorization: expectedAuthorization },
      });
      const version = await validated("Bearer update");
      const preview = await previewImpact(actor, version.id, request);
      expect(preview.blockers).toEqual([]);
      await activateVersion(
        actor,
        version.id,
        {
          payloadHash: preview.payloadHash,
          expectedActiveVersionId: preview.activeVersionId,
          expectedRuntimeRevision: preview.runtimeRevision!,
        },
        request
      );
      expect((await observeActive(actor, request)).observation.state).toBe("verified");
      expect(ownerCalls.map((call) => call.method)).toEqual(["GET", "POST", "GET"]);
    });

    it("does not promote Board API keys into workspace owner authority", async () => {
      const version = await validated("Denied key update");
      const keyActor = { ...actor, via: "api-key" as const };
      const request = new Request("https://console.fixture.invalid/api/v1/board", {
        headers: { authorization: "Bearer fixture-board-key" },
      });
      const preview = await previewImpact(keyActor, version.id, request);
      expect(preview.runtimeRevision).toBeNull();
      await expect(
        activateVersion(
          keyActor,
          version.id,
          {
            payloadHash: version.payloadHash,
            expectedActiveVersionId: null,
            expectedRuntimeRevision: revision,
          },
          request
        )
      ).rejects.toThrow("current session");
      expect(ownerCalls).toHaveLength(0);
    });

    it("refuses stale runtime baseline and approved hash changes", async () => {
      const version = await validated("Changed");
      const input = await approval(version);
      await expect(
        activateVersion(actor, version.id, { ...input, payloadHash: "0".repeat(64) })
      ).rejects.toThrow("reviewed version");
      revision = hashPayload({ changed: true });
      await expect(activateVersion(actor, version.id, input)).rejects.toThrow("HTTP 409");
      expect((await getVersion(actor, version.id))?.status).toBe("validated");
    });

    it("downgrades observed state on drift, unavailable evidence or foreign readback", async () => {
      const version = await validated("Changed");
      await apply(version);
      await observeActive(actor);
      payload = { workspace: { name: "External change" } };
      const drift = await observeActive(actor);
      expect(drift.observation.state).toBe("partial");
      expect(drift.version?.status).toBe("active");
      failReadback = true;
      expect((await observeActive(actor)).observation.state).toBe("unverified");
      failReadback = false;
      wrongScope = true;
      expect((await observeActive(actor)).observation.state).toBe("unverified");
    });

    it("rolls back local promotion and audit atomically when audit fails; exact owner apply can retry", async () => {
      const first = await validated("One");
      await apply(first);
      const second = await validated("Two");
      const input = await approval(second);
      vi.spyOn(audit, "appendAudit").mockRejectedValueOnce(new Error("fixture audit unavailable"));
      await expect(activateVersion(actor, second.id, input)).rejects.toThrow(
        "fixture audit unavailable"
      );
      expect((await getVersion(actor, first.id))?.status).toBe("active");
      expect((await getVersion(actor, second.id))?.status).toBe("validated");
      expect((await activateVersion(actor, second.id, input)).version.status).toBe("active");
      expect((await getVersion(actor, first.id))?.status).toBe("superseded");
    });

    it("restores a prior payload only as a new validated/applied version, preserving history", async () => {
      const first = await validated("One");
      await apply(first);
      const second = await validated("Two");
      await apply(second);
      const restored = await rollbackTo(actor, first.id);
      expect(restored).toMatchObject({
        status: "draft",
        version: 3,
        rollbackOf: first.id,
        payload: first.payload,
      });
      await expect(
        activateVersion(actor, restored.id, {
          payloadHash: restored.payloadHash,
          expectedActiveVersionId: second.id,
          expectedRuntimeRevision: revision,
        })
      ).rejects.toThrow("validated");
      await validateVersion(actor, restored.id);
      await apply(restored);
      expect((await observeActive(actor)).version?.id).toBe(restored.id);
      expect((await getVersion(actor, first.id))?.status).toBe("superseded");
      expect((await getVersion(actor, second.id))?.status).toBe("superseded");
    });

    it("blocks unsupported runtime sections and scope crossing before apply", async () => {
      const draft = await createDraft(actor, {
        workspace: { name: "Changed" },
        connections: ["fixture-hubspot"],
      });
      await validateVersion(actor, draft.id);
      expect((await previewImpact(actor, draft.id)).blockers.join(" ")).toContain(
        "Only workspace.name"
      );
      expect(await getVersion({ ...actor, tenantId: "foreign-tenant" }, draft.id)).toBeNull();
      expect(await getVersion({ ...actor, workspaceId: "foreign-workspace" }, draft.id)).toBeNull();
      await expect(rollbackTo(actor, draft.id)).rejects.toThrow("previously applied");
      expect(ownerCalls.filter((call) => call.method === "POST")).toHaveLength(0);
      const rows = await query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM platform_board.config_versions WHERE tenant_id = $1",
        [actor.tenantId]
      );
      expect(rows[0].count).toBe("1");
    });
  }
);
