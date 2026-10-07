import type { RelationalStoreAdapter } from "@spineworkspace/adapters";
import { describe, expect, it } from "vitest";

import { canonicalTenantRegisteredQuery } from "./relational-store-binding";

function stubStore(
  queryImpl: RelationalStoreAdapter["query"]
): RelationalStoreAdapter {
  return {
    query: queryImpl,
    async transaction<T>(fn: (client: RelationalStoreAdapter) => Promise<T>) {
      return fn({ query: queryImpl, transaction: stubStore(queryImpl).transaction });
    },
  };
}

describe("canonicalTenantRegisteredQuery", () => {
  it("returns true when tenant row exists", async () => {
    const store = stubStore(async <T>(_sql: string, params?: unknown[]) => {
      return [{ id: params?.[0] }] as T[];
    });
    await expect(canonicalTenantRegisteredQuery(store, "t1")).resolves.toBe(true);
  });

  it("returns false when tenant row is absent", async () => {
    const store = stubStore(async () => []);
    await expect(canonicalTenantRegisteredQuery(store, "missing")).resolves.toBe(false);
  });
});
