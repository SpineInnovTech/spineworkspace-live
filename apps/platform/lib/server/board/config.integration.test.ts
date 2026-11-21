import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createConfigurationOwnerFixture } from "./fixtures/configuration-owner.mjs";
import type { BoardActor } from "./types";
vi.mock("server-only", () => ({}));
vi.mock("../session", () => ({ getGatewaySessionCredential: vi.fn(async () => "fixture-session") }));
import { getGatewaySessionCredential } from "../session";
import { activateVersion, createDraft, getActiveVersion, getVersion, listVersions, observeActive, previewImpact, rollbackTo, validateVersion } from "./config";
import { listAuditForTarget } from "./audit";

const actor: BoardActor = { userId:"user-a",tenantId:"tenant-a",workspaceId:"workspace-a",role:"admin",profile:"admin",via:"session",
  permissions:["board.read","board.configure","board.activate","board.audit.read"],policyVersion:"fixture.v1",traceId:"fixture-trace" };
const request = new Request("https://platform.fixture/configuration");
let fixture: ReturnType<typeof createConfigurationOwnerFixture>;
let upstream: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fixture=createConfigurationOwnerFixture();
  vi.stubEnv("IW_GATEWAY_URL","https://gateway.fixture");
  // Even when the old frontend persistence binding is disabled or accidentally
  // populated, every operation must go through the current session and owner.
  vi.stubEnv("PLATFORM_BOARD_PERSISTENCE","disabled"); vi.stubEnv("DATABASE_URL","postgres://never-use.invalid/forbidden");
  vi.mocked(getGatewaySessionCredential).mockResolvedValue("fixture-session");
  upstream=vi.fn(async (url:string,init:RequestInit) => {
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer fixture-session");
    expect(new Headers(init.headers).get("x-expected-workspace-id")).toBe(actor.workspaceId);
    expect(init).toMatchObject({ cache:"no-store",redirect:"manual" });
    return fixture.dispatch(new Request(url,init));
  });
  vi.stubGlobal("fetch",upstream);
});
afterEach(()=>{fixture.close();vi.unstubAllGlobals();vi.unstubAllEnvs();});

describe("hosted Configuration Console → Gateway → real SQLite owner",()=>{
  it("completes draft, validation, preview, apply, separate observation and rollback draft with durable audit",async()=>{
    expect(await listVersions(actor,request)).toEqual([]); expect(await getActiveVersion(actor,request)).toBeNull();
    const draft=await createDraft(actor,{workspace:{name:"From Console"}},request);
    expect(draft.status).toBe("draft");
    const validated=await validateVersion(actor,draft.id,request);expect(validated.version.status).toBe("validated");
    const preview=await previewImpact(actor,draft.id,request);expect(preview.changes).toEqual([{path:"workspace.name",before:"Before",after:"From Console"}]);
    const applied=await activateVersion(actor,draft.id,{payloadHash:preview.payloadHash,expectedActiveVersionId:preview.activeVersionId,expectedRuntimeRevision:preview.runtimeRevision},request);
    expect(applied.version.status).toBe("active");expect(applied.version.observation).toBeNull();
    expect((await getVersion(actor,draft.id,request))?.status).toBe("active");
    const observation=await observeActive(actor,request);expect(observation.observation.state).toBe("verified");
    expect(fixture.raw.prepare("SELECT name FROM workspaces WHERE id='workspace-a'").get()?.name).toBe("From Console");
    const rollback=await rollbackTo(actor,draft.id,request);expect(rollback).toMatchObject({status:"draft",rollbackOf:draft.id});
    expect((await listAuditForTarget(actor,"config_version",draft.id,request)).map(event=>event.action)).toContain("configuration.observe");
  });
  it("keeps previous applied state after a failed runtime CAS and reports the conflict",async()=>{
    const draft=await createDraft(actor,{workspace:{name:"Intended"}},request);await validateVersion(actor,draft.id,request);
    const preview=await previewImpact(actor,draft.id,request);fixture.raw.exec("UPDATE workspaces SET name='Concurrent' WHERE id='workspace-a'");
    await expect(activateVersion(actor,draft.id,{payloadHash:preview.payloadHash,expectedActiveVersionId:preview.activeVersionId,expectedRuntimeRevision:preview.runtimeRevision},request)).rejects.toMatchObject({status:409});
    expect((await getVersion(actor,draft.id,request))?.status).toBe("validated");
  });
  it("denies missing sessions without forwarding anonymous requests and honors revoked owner membership",async()=>{
    vi.mocked(getGatewaySessionCredential).mockResolvedValue(null);
    await expect(listVersions(actor,request)).rejects.toMatchObject({status:401});expect(upstream).not.toHaveBeenCalled();
    vi.mocked(getGatewaySessionCredential).mockResolvedValue("fixture-session");fixture.raw.exec("UPDATE tenant_users SET status='revoked'");
    await expect(listVersions(actor,request)).rejects.toMatchObject({status:403});
  });
  it("rejects unsupported configuration fields instead of saving an unusable plan",async()=>{
    await expect(createDraft(actor,{workspace:{name:"A"},connections:["fixture"]},request)).rejects.toMatchObject({status:400});
    expect(await listVersions(actor,request)).toEqual([]);
  });
  it("rejects cross-workspace or malformed readback and exposes a retryable owner failure",async()=>{
    upstream.mockResolvedValueOnce(Response.json({format:"configuration-lifecycle.v1",scope:{tenantId:"tenant-a",workspaceId:"workspace-b",principalId:"user-a"},asOf:new Date().toISOString(),data:{versions:[],activeVersionId:null,truncated:false}}));
    await expect(listVersions(actor,request)).rejects.toMatchObject({reason:"unreachable"});
    upstream.mockResolvedValueOnce(Response.json({error:"fixture"},{status:503}));
    await expect(listVersions(actor,request)).rejects.toMatchObject({reason:"unreachable"});
  });
});
