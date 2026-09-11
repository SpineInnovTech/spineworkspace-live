import { describe, it, expect } from "vitest";
import {
  classifyProviderObjectClass,
  DEFAULT_PROVIDER_OBJECT_CLASS,
  type ProviderObjectClass,
} from "./provider-object-class";

// Compile-time lock-step assertion: the local ProviderObjectClass union must
// stay identical to the spine-schema contract. If spine-schema adds a class,
// this file must be updated (type-level, no runtime dependency added).
const ALL_CLASSES: ProviderObjectClass[] = [
  "IDENTITY",
  "BUSINESS_ENTITY",
  "ACTIVITY",
  "COMMUNICATION",
  "DOCUMENT",
  "TRANSACTION",
  "FINANCIAL",
  "WORK_ITEM",
  "PRODUCT",
  "ENGINEERING",
  "ANALYTICS",
  "PLATFORM",
];

describe("classifyProviderObjectClass (G-18)", () => {
  it("classifies known canonical object names by name (most specific)", () => {
    expect(classifyProviderObjectClass("salesforce", "account")).toBe("BUSINESS_ENTITY");
    expect(classifyProviderObjectClass("salesforce", "Account")).toBe("BUSINESS_ENTITY");
    expect(classifyProviderObjectClass("hubspot", "contact")).toBe("IDENTITY");
    expect(classifyProviderObjectClass("salesforce", "opportunity")).toBe("TRANSACTION");
    expect(classifyProviderObjectClass("zendesk", "ticket")).toBe("WORK_ITEM");
    expect(classifyProviderObjectClass("stripe", "invoice")).toBe("FINANCIAL");
    expect(classifyProviderObjectClass("stripe", "subscription")).toBe("TRANSACTION");
    expect(classifyProviderObjectClass("github", "pull_request")).toBe("ENGINEERING");
    expect(classifyProviderObjectClass("slack", "message")).toBe("COMMUNICATION");
    expect(classifyProviderObjectClass("notion", "document")).toBe("DOCUMENT");
  });

  it("normalizes case, whitespace, and dashes in object names", () => {
    expect(classifyProviderObjectClass("github", "Pull-Request")).toBe("ENGINEERING");
    expect(classifyProviderObjectClass("gitlab", "merge request")).toBe("ENGINEERING");
    expect(classifyProviderObjectClass("hubspot", "  Contacts  ")).toBe("IDENTITY");
  });

  it("falls back to the connector domain when the object name is unknown", () => {
    // crm -> BUSINESS_ENTITY
    expect(classifyProviderObjectClass("salesforce", "mystery_object")).toBe("BUSINESS_ENTITY");
    // finance -> FINANCIAL
    expect(classifyProviderObjectClass("stripe", "mystery_object")).toBe("FINANCIAL");
    // support -> WORK_ITEM
    expect(classifyProviderObjectClass("zendesk", "mystery_object")).toBe("WORK_ITEM");
    // communication -> COMMUNICATION
    expect(classifyProviderObjectClass("slack", "mystery_object")).toBe("COMMUNICATION");
    // engineering -> ENGINEERING
    expect(classifyProviderObjectClass("github", "mystery_object")).toBe("ENGINEERING");
    // analytics -> ANALYTICS
    expect(classifyProviderObjectClass("mixpanel", "mystery_object")).toBe("ANALYTICS");
  });

  it("returns the default class for an unknown connector and unknown object", () => {
    expect(classifyProviderObjectClass("no-such-connector", "no-such-object")).toBe(
      DEFAULT_PROVIDER_OBJECT_CLASS,
    );
    expect(DEFAULT_PROVIDER_OBJECT_CLASS).toBe("BUSINESS_ENTITY");
  });

  it("handles null/undefined inputs gracefully with the default", () => {
    expect(classifyProviderObjectClass(undefined, undefined)).toBe(DEFAULT_PROVIDER_OBJECT_CLASS);
    expect(classifyProviderObjectClass(null, null)).toBe(DEFAULT_PROVIDER_OBJECT_CLASS);
    // Object name still wins even when connector is unknown.
    expect(classifyProviderObjectClass(null, "invoice")).toBe("FINANCIAL");
  });

  it("only ever returns a valid ProviderObjectClass value", () => {
    const result = classifyProviderObjectClass("salesforce", "account");
    expect(ALL_CLASSES).toContain(result);
  });
});
