import { describe, it, expect } from "vitest";
import { classifyFlow, createLoader } from "./index";

describe("Loader", () => {
  it("classifies HubSpot as Flow A", () => {
    expect(classifyFlow("hubspot", "contact")).toBe("A");
  });

  it("classifies Gmail as Flow B", () => {
    expect(classifyFlow("gmail", "message")).toBe("B");
  });

  it("classifies ChatGPT as Flow C", () => {
    expect(classifyFlow("chatgpt", "session")).toBe("C");
  });

  it("creates loader with config", () => {
    const loader = createLoader({
      tenant_id: "test",
      normalizer_url: "http://localhost:8786",
      store_url: "http://localhost:8787",
      pipeline_queue: "pipeline",
      max_retries: 3,
      timeout_ms: 30000,
    });
    expect(loader).toHaveProperty("load");
    expect(loader).toHaveProperty("classifyFlow");
  });
});
