import { afterEach, describe, expect, it, vi } from "vitest";
import knowledge from "./index";

vi.mock("cloudflare:workers", () => ({
  DurableObject: class DurableObject {},
}));

afterEach(() => vi.restoreAllMocks());

function uploadEnv() {
  return {
    DATABASE_URL: "",
    ENVIRONMENT: "test",
    DB: { prepare: vi.fn() },
    FILES: { put: vi.fn() },
    STORE: { fetch: vi.fn() },
    TASKS_QUEUE: { send: vi.fn() },
    AI: { run: vi.fn() },
    VECTORIZE_INDEX: { upsert: vi.fn() },
  };
}

describe("Knowledge upload compatibility route without a storage writer", () => {
  it("preserves the missing-tenant rejection", async () => {
    const request = new Request("https://knowledge.test/v1/store/upload", {
      method: "POST",
      body: "file bytes",
    });
    const response = await knowledge.fetch(request, uploadEnv());

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "x-tenant-id header required" });
    expect(request.bodyUsed).toBe(false);
  });

  it.each([
    ["test", "application/octet-stream", "file bytes"],
    ["production", "multipart/form-data; boundary=upload", "--upload\r\nfile bytes\r\n--upload--"],
    ["test", "application/json", JSON.stringify({ file_id: "unpersisted-id", content: "file bytes" })],
  ])("rejects %s %s uploads without acknowledging or consuming data", async (environment, contentType, body) => {
    const env = { ...uploadEnv(), ENVIRONMENT: environment };
    const network = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Unexpected network"));
    const request = new Request("https://knowledge.test/v1/store/upload", {
      method: "POST",
      headers: {
        "content-type": contentType,
        "x-tenant-id": "tenant-a",
        "x-correlation-id": "upload-regression",
      },
      body,
    });
    const response = await knowledge.fetch(request, env);
    const result = await response.json();

    expect(response.status).toBe(503);
    expect(result).toEqual({
      success: false,
      error: {
        code: "STORE_UNAVAILABLE",
        message: "File storage is unavailable. Your file was not uploaded.",
      },
      correlation_id: "upload-regression",
    });
    expect(result).not.toHaveProperty("file_id");
    expect(result).not.toHaveProperty("instructions");
    expect(request.bodyUsed).toBe(false);
    expect(env.DB.prepare).not.toHaveBeenCalled();
    expect(env.FILES.put).not.toHaveBeenCalled();
    expect(env.STORE.fetch).not.toHaveBeenCalled();
    expect(env.TASKS_QUEUE.send).not.toHaveBeenCalled();
    expect(env.AI.run).not.toHaveBeenCalled();
    expect(env.VECTORIZE_INDEX.upsert).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });

  it("leaves Knowledge health available while upload storage is unavailable", async () => {
    const response = await knowledge.fetch(new Request("https://knowledge.test/health"), uploadEnv());
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ service: "knowledge", status: "ok" });
  });
});
