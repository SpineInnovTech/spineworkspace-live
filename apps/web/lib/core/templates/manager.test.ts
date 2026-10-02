import { describe, expect, it } from "vitest";
import { TemplateManager } from "./manager";
import { InMemoryTemplateInstanceStore } from "./store";

describe("TemplateManager", () => {
  it("creates instances through the injected store", async () => {
    const manager = new TemplateManager(new InMemoryTemplateInstanceStore());
    const instance = await manager.createInstance("deal-tracker", "user-1", { stage: "Prospecting" });
    expect(instance?.templateId).toBe("deal-tracker");
    expect(instance?.status).toBe("draft");
  });

  it("returns honest NOT_WIRED when capability mapping is absent", async () => {
    const manager = new TemplateManager(new InMemoryTemplateInstanceStore());
    const instance = await manager.createInstance("deal-tracker", "user-1");
    expect(instance).not.toBeNull();
    const result = await manager.executeAction("deal-tracker", instance!.id, "add-event");
    expect(result.success).toBe(false);
    expect(result.error).toBe("NOT_WIRED");
  });
});
