import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/spine-work-write", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/spine-work-write")>();
  return {
    ...actual,
    resolveWorkWriteMode: () => "canonical" as const,
    fetchSpineTenantId: vi.fn(async () => ({ tenantId: "tnt_1", status: 200 })),
    postCanonicalWorkToPipeline: vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })),
    newWorkId: () => "work-test-1",
  };
});

import { createCanonicalWorkRecord } from "./create-canonical-work-record";
import { postCanonicalWorkToPipeline } from "@/lib/spine-work-write";

function fakeJwt(sub: string): string {
  const b64 = (v: unknown) =>
    Buffer.from(JSON.stringify(v)).toString("base64url");
  return `${b64({ alg: "none" })}.${b64({ sub })}.sig`;
}

describe("createCanonicalWorkRecord", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns work_id when pipeline accepts upsert", async () => {
    const result = await createCanonicalWorkRecord(`Bearer ${fakeJwt("user-1")}`, {
      title: "Agent task",
      department: "bizops",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.work_id).toBe("work-test-1");
      expect(result.tenant_id).toBe("tnt_1");
    }
  });

  it("rejects empty title", async () => {
    const result = await createCanonicalWorkRecord(`Bearer ${fakeJwt("user-1")}`, { title: "  " });
    expect(result.ok).toBe(false);
  });

  it("reports Pipeline unavailable instead of writing canonical work itself", async () => {
    vi.mocked(postCanonicalWorkToPipeline).mockResolvedValueOnce(new Response("{}", { status: 502 }));
    const result = await createCanonicalWorkRecord(`Bearer ${fakeJwt("user-1")}`, { title: "Agent task" });
    expect(result).toEqual({ ok: false, error: "pipeline_unavailable", status: 503 });
  });

  it("reports Pipeline unavailable when it cannot be reached", async () => {
    vi.mocked(postCanonicalWorkToPipeline).mockRejectedValueOnce(new Error("network down"));
    const result = await createCanonicalWorkRecord(`Bearer ${fakeJwt("user-1")}`, { title: "Agent task" });
    expect(result).toEqual({ ok: false, error: "pipeline_unavailable", status: 503 });
  });
});

