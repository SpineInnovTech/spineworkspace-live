import { describe, it, expect } from "vitest";
import { createNormalizer } from "./index";

describe("Normalizer", () => {
  it("creates normalizer with config", () => {
    const normalizer = createNormalizer({
      tenant_id: "test",
      schema_version: "1.0.0",
      allowed_entity_types: ["contact", "account"],
      canonical_fields: {
        contact: ["id", "name", "email"],
        account: ["id", "name", "domain"],
      },
    });
    expect(normalizer).toHaveProperty("normalize");
  });

  it("normalizes a contact entity", async () => {
    const normalizer = createNormalizer({
      tenant_id: "test",
      schema_version: "1.0.0",
      allowed_entity_types: ["contact"],
      canonical_fields: {
        contact: ["id", "name", "email", "phone"],
      },
    });

    const result = await normalizer.normalize(
      {
        source_id: "hubspot-123",
        name: "John Doe",
        email: "john@example.com",
        phone: "+1234567890",
        extra_field: "should be pruned",
      },
      {
        tenant_id: "test",
        entity_type: "contact",
        source: "hubspot",
      }
    );

    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("canonical_id");
    expect(result.entity_type).toBe("contact");
    expect(result.source).toBe("hubspot");
    expect(result.name).toBe("John Doe");
  });
});
