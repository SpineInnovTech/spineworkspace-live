import { afterEach, beforeEach, expect, it, vi } from "vitest";
const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...await import("./policy"), resolveBoardActor }));
vi.mock("../session", () => ({ getGatewaySessionCredential: async () => "fixture-session" }));
import { dispatchBoardRequest } from "./dispatch";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "../../board-scope";
import type { BoardActor } from "./types";
const actor: BoardActor = { tenantId:"tenant-a",workspaceId:"workspace-a",userId:"actor-a",role:"admin",profile:"admin",via:"session",
  policyVersion:"fixture",traceId:"fixture",permissions:["board.read","board.configure"] };
beforeEach(()=>{resolveBoardActor.mockResolvedValue(actor);vi.stubEnv("IW_GATEWAY_URL","https://gateway.fixture");});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
it.each([null,boardScopeKey({...actor,workspaceId:"other"}),boardScopeKey({...actor,userId:"other"})])("requires the current browser scope before configuration reads and writes (%s)",async scope=>{
  const fetcher=vi.fn();vi.stubGlobal("fetch",fetcher);
  for(const method of ["GET","POST"]){
    const result=await dispatchBoardRequest(new Request("https://platform.fixture/api/v1/board/configuration",{method,
      headers:scope===null?{}:{[BOARD_SCOPE_HEADER]:scope},...(method==="POST"?{body:JSON.stringify({payload:{workspace:{name:"Blocked"}}})}:{})}),method==="POST"?["configuration","drafts"]:["configuration"]);
    expect(result.status).toBe(409);
  }
  expect(fetcher).not.toHaveBeenCalled();
});
it("passes the verified scope to Gateway and surfaces its denied or unavailable outcome",async()=>{
  const fetcher=vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async()=>Response.json({error:"fixture"},{status:403}));vi.stubGlobal("fetch",fetcher);
  const result=await dispatchBoardRequest(new Request("https://platform.fixture/api/v1/board/configuration",{headers:{[BOARD_SCOPE_HEADER]:boardScopeKey(actor)}}),["configuration"]);
  expect(result.status).toBe(403);const init=fetcher.mock.calls[0]?.[1] as RequestInit|undefined;
  expect(new Headers(init?.headers).get("x-expected-workspace-id")).toBe(actor.workspaceId);
});
