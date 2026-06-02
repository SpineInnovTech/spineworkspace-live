import * as pack from "@codahq/packs-sdk";

export const newPack = pack.newPack();

// ─── GATEWAY ENVIRONMENT & AUTH CONFIGURATION ────────────────────────────────
newPack.addNetworkDomain("gateway.integratewise.ai");

// Authenticate via Cloudflare Zero Trust SSO Header
newPack.setUserAuthentication({
  type: pack.AuthenticationType.HeaderBearerToken,
  instructionsUrl: "https://docs.integratewise.ai/sso/cloudflare-zero-trust",
});

// ─── BOOK OF RECORDS DATA SCHEMA ─────────────────────────────────────────────
const BookOfRecordsSchema = pack.makeObjectSchema({
  properties: {
    id: { type: pack.ValueType.String, required: true },
    tenantId: { type: pack.ValueType.String, required: true },
    category: { type: pack.ValueType.String, required: true },
    topic: { type: pack.ValueType.String, required: true },
    content: { type: pack.ValueType.String, required: true },
    version: { type: pack.ValueType.String, required: true },
    governanceState: { type: pack.ValueType.String, required: true },
    updatedAt: { type: pack.ValueType.String, required: true },
  },
  displayProperty: "topic",
  idProperty: "id",
});

// ─── FORMULA: WRITE / COMMIT TO BOOK OF RECORDS ──────────────────────────────
newPack.addFormula({
  name: "CommitToBookOfRecords",
  description: "Formats and writes a Coda document or page directly to the IntegrateWise Spine Substrate as a Book of Records entry.",
  parameters: [
    pack.makeParameter({
      type: pack.ParameterType.String,
      name: "category",
      description: "Memory category (e.g., '01 Product & Engineering/01-Engineering')",
    }),
    pack.makeParameter({
      type: pack.ParameterType.String,
      name: "topic",
      description: "The topic or file name of the document",
    }),
    pack.makeParameter({
      type: pack.ParameterType.String,
      name: "content",
      description: "Clean Markdown content of the document",
    }),
  ],
  resultType: pack.ValueType.Object,
  schema: BookOfRecordsSchema,
  isAction: true, // Configured as a clickable Button Action in Coda UI

  execute: async function ([category, topic, content], context) {
    const payload = {
      category,
      topic,
      content,
      metadata: {
        source: "coda-workbench",
        version: "2.1.0",
        governance_state: "staging", // Default to staging queue for HITL approval
      },
    };

    const response = await context.fetcher.fetch({
      method: "POST",
      url: "https://gateway.integratewise.ai/api/v1/cognitive/truth/commit",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (response.status !== 200) {
      throw new Error(`Failed to commit Book of Records entry: ${response.body?.error || response.statusText}`);
    }

    return response.body as any;
  },
});

// ─── SYNC TABLE: PROJECTIONS FROM ORG_MEMORY ─────────────────────────────────
newPack.addSyncTable({
  name: "BookOfRecords",
  schema: BookOfRecordsSchema,
  identityName: "BookOfRecordsEntry",
  description: "Syncs promoted and approved corporate memory items directly into a Coda interactive table.",
  formula: {
    name: "SyncBookOfRecords",
    description: "Fetches live org_memory items from the D1 Spine cache.",
    parameters: [],
    execute: async function ([], context) {
      const response = await context.fetcher.fetch({
        method: "GET",
        url: "https://gateway.integratewise.ai/api/v1/cognitive/memory/org",
      });

      if (response.status !== 200) {
        throw new Error(`Failed to fetch Book of Records: ${response.statusText}`);
      }

      const items = (response.body as any).items || [];
      const rows = items.map((item: any) => ({
        id: item.id,
        tenantId: item.tenant_id,
        category: item.category,
        topic: item.topic,
        content: item.content,
        version: item.version || "1.0.0",
        governanceState: item.governance_state,
        updatedAt: item.updated_at,
      }));

      return {
        result: rows,
      };
    },
  },
});
