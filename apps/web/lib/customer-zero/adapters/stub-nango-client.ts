/**
 * Stub Nango client — deterministic sample data for the activation demo.
 *
 * This lets the Customer Zero activation flow run end-to-end (enable → sync →
 * hydrate the Spine) WITHOUT a live Nango account. Replace with a real
 * `@nangohq/node` client in production; the adapter contract is identical.
 */

import type { NangoClient } from "./nango-adapter"

const SAMPLE: Record<string, Record<string, Array<Record<string, unknown>>>> = {
  salesforce: {
    Account: [
      { id: "001A", Name: "Acme Corp", Website: "acme.com", AnnualRevenue: 1_200_000, Health: 62 },
      { id: "001B", Name: "Globex", Website: "globex.com", AnnualRevenue: 480_000, Health: 78 },
    ],
    Contact: [
      { id: "003A", Name: "Jane Roe", Email: "jane@acme.com", AccountId: "001A" },
      { id: "003B", Name: "John Doe", Email: "john@globex.com", AccountId: "001B" },
    ],
    Case: [
      { id: "500A", Subject: "Login outage", Status: "Open", AccountId: "001A", Priority: "High" },
    ],
    Task: [
      { id: "00TA", Subject: "Renewal QBR", Status: "Not Started", AccountId: "001A" },
    ],
  },
  slack: {
    Channel: [
      { id: "C01", name: "acme-cs", is_member: true },
    ],
    Message: [
      { id: "M01", channel: "C01", text: "Escalation: Acme reports repeated outages", user: "U1", ts: "1719800000.0001" },
    ],
  },
}

export function createStubNangoClient(): NangoClient {
  return {
    async createConnection({ providerConfigKey, connectionId, scopes }) {
      return { connectionId: connectionId || `${providerConfigKey}-conn`, scopes }
    },
    async listRecords({ providerConfigKey, model }) {
      return SAMPLE[providerConfigKey]?.[model] ?? []
    },
  }
}
