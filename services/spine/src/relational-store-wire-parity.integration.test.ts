/**
 * G-24 wire transport parity — same canonical query, Neon HTTP vs Postgres wire.
 *
 * Requires both env vars on the same Neon branch:
 *   DATABASE_URL           — Neon serverless HTTP (Worker default)
 *   G24_WIRE_DATABASE_URL  — postgres:// pooled/direct wire URL
 *
 * Optional: G24_PROOF_TENANT_ID or FULL_STACK_WIRING_TENANT_ID (default tenant-a)
 */
import { bindPgRelationalStore } from "@spineworkspace/adapters";
import { Client } from "pg";
import { describe, expect, it } from "vitest";

import {
  canonicalTenantRegisteredQuery,
  workbenchRelationalStore,
} from "./relational-store-binding";

const httpDatabaseUrl = process.env.DATABASE_URL?.trim();
const wireDatabaseUrl = process.env.G24_WIRE_DATABASE_URL?.trim();
const tenantId =
  process.env.G24_PROOF_TENANT_ID?.trim() ||
  process.env.FULL_STACK_WIRING_TENANT_ID?.trim() ||
  "tenant-a";

const live = Boolean(httpDatabaseUrl && wireDatabaseUrl);
const suite = live ? describe : describe.skip;

suite("G-24 relational store wire transport parity (live)", () => {
  it("canonicalTenantRegisteredQuery agrees on Neon HTTP vs pg wire", async () => {
    const httpBinding = workbenchRelationalStore({ DATABASE_URL: httpDatabaseUrl });
    const httpResult = await canonicalTenantRegisteredQuery(httpBinding.adapter, tenantId);

    const client = new Client({ connectionString: wireDatabaseUrl });
    await client.connect();
    try {
      const wireBinding = bindPgRelationalStore(client);
      const wireResult = await canonicalTenantRegisteredQuery(wireBinding.adapter, tenantId);
      expect(wireResult).toBe(httpResult);
    } finally {
      await client.end();
    }
  });
});
