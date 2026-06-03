/**
 * IntegrateWise Coda Control Surface — Template Builder
 *
 * Creates a complete Coda document with pages, tables, and views
 * that mirror the IntegrateWise architecture layers.
 *
 * Usage:
 *   CODA_API_TOKEN=xxx npx tsx template.ts
 *
 * Requires: Coda API token with doc creation permissions
 */

import * as https from "https";

// ─── CONFIGURATION ───────────────────────────────────────────────────────────

const CODA_API_TOKEN = process.env.CODA_API_TOKEN;
const CODA_API_BASE = "https://coda.io/apis/v1";

if (!CODA_API_TOKEN) {
  console.error("Error: CODA_API_TOKEN environment variable is required");
  process.exit(1);
}

// ─── HTTP HELPERS ────────────────────────────────────────────────────────────

async function codaRequest(method: string, path: string, body?: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const url = new URL(`${CODA_API_BASE}${path}`);
    const options: https.RequestOptions = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: {
        Authorization: `Bearer ${CODA_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve(data);
        }
      });
    });

    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ─── TEMPLATE STRUCTURE ──────────────────────────────────────────────────────

const TEMPLATE = {
  title: "IntegrateWise — Operations Control Surface",
  sections: [
    {
      name: "Dashboard",
      description: "System overview, counts, and recent activity",
      icon: "📊",
    },
    {
      name: "Spine",
      description: "Book of Records + Book of Projects — The Foundation",
      icon: "📚",
    },
    {
      name: "Personal Memory",
      description: "L2 — User's personal notes, docs, behavioral patterns",
      icon: "🧠",
    },
    {
      name: "Org Memory",
      description: "L2.1 — Read-only view of canonical org memory",
      icon: "🏛️",
    },
    {
      name: "Teams",
      description: "L3 Teams — Shared context, collaborative ops",
      icon: "👥",
    },
    {
      name: "Think",
      description: "L3 Think — Strategy surface, AI Search",
      icon: "💡",
    },
    {
      name: "Ops",
      description: "L4 — Tasks, pipelines, live connectors",
      icon: "⚙️",
    },
    {
      name: "Agents",
      description: "L5 — Autonomous execution, Twin status",
      icon: "🤖",
    },
    {
      name: "Admin",
      description: "L6 — Audit logs, governance history, pipeline status",
      icon: "📋",
    },
    {
      name: "Twin",
      description: "L7 — Full memory view, Entity 360",
      icon: "🪞",
    },
  ],
};

// ─── TEMPLATE BUILDER ────────────────────────────────────────────────────────

async function createTemplate(): Promise<void> {
  console.log("🏗️  Creating IntegrateWise Control Surface template...\n");

  // Step 1: Create the document
  console.log("📄 Creating document...");
  const doc = await codaRequest("POST", "/docs", {
    title: TEMPLATE.title,
  });
  console.log(`   ✅ Document created: ${doc.id}`);
  console.log(`   📎 https://coda.io/d/${doc.id}\n`);

  // Step 2: Create pages for each architecture layer
  console.log("📑 Creating pages...");
  const pageIds: Record<string, string> = {};

  for (const section of TEMPLATE.sections) {
    const page = await codaRequest("POST", `/docs/${doc.id}/pages`, {
      title: `${section.icon} ${section.name}`,
      subtitle: section.description,
    });
    pageIds[section.name] = page.id;
    console.log(`   ✅ ${section.name}`);
  }
  console.log();

  // Step 3: Create tables
  console.log("📊 Creating tables...");

  // Book of Records table
  await codaRequest("POST", `/docs/${doc.id}/tables`, {
    name: "Book of Records",
    pageId: pageIds["Spine"],
    columns: [
      { name: "Topic", type: "String" },
      { name: "Category", type: "String" },
      { name: "Content", type: "String" },
      { name: "Version", type: "String" },
      {
        name: "Governance State",
        type: "SelectList",
        selectOptions: ["staging", "approved", "published", "archived"],
      },
      { name: "Updated At", type: "Date" },
    ],
  });
  console.log("   ✅ Book of Records");

  // Book of Projects table
  await codaRequest("POST", `/docs/${doc.id}/tables`, {
    name: "Book of Projects",
    pageId: pageIds["Spine"],
    columns: [
      { name: "Project Name", type: "String" },
      {
        name: "Status",
        type: "SelectList",
        selectOptions: ["active", "paused", "completed", "archived"],
      },
      { name: "Priority", type: "SelectList", selectOptions: ["high", "medium", "low"] },
      { name: "Owner", type: "String" },
      { name: "Last Updated", type: "Date" },
      { name: "Summary", type: "String" },
    ],
  });
  console.log("   ✅ Book of Projects");

  // Personal Memory table
  await codaRequest("POST", `/docs/${doc.id}/tables`, {
    name: "Personal Memory",
    pageId: pageIds["Personal Memory"],
    columns: [
      { name: "Subject", type: "String" },
      {
        name: "Memory Type",
        type: "SelectList",
        selectOptions: [
          "preference",
          "behavioral_pattern",
          "decision",
          "skill_signal",
          "communication_style",
          "priority_pattern",
        ],
      },
      { name: "Content", type: "String" },
      { name: "Confidence", type: "Number" },
      {
        name: "Source",
        type: "SelectList",
        selectOptions: ["explicit", "inferred", "connector_derived", "session_derived"],
      },
      { name: "Is Active", type: "Checkbox" },
      { name: "Created At", type: "Date" },
    ],
  });
  console.log("   ✅ Personal Memory");

  // Triage Queue table
  await codaRequest("POST", `/docs/${doc.id}/tables`, {
    name: "Triage Queue",
    pageId: pageIds["Admin"],
    columns: [
      { name: "Content", type: "String" },
      { name: "Session ID", type: "String" },
      { name: "User ID", type: "String" },
      { name: "Role", type: "SelectList", selectOptions: ["user", "assistant", "system", "tool"] },
      {
        name: "Promotion State",
        type: "SelectList",
        selectOptions: ["pending", "flagged", "promoted", "rejected"],
      },
      { name: "Created At", type: "Date" },
    ],
  });
  console.log("   ✅ Triage Queue");

  // Teams table
  await codaRequest("POST", `/docs/${doc.id}/tables`, {
    name: "Teams",
    pageId: pageIds["Teams"],
    columns: [
      { name: "Team Name", type: "String" },
      { name: "Members", type: "String" },
      { name: "Shared Context", type: "String" },
      { name: "Status", type: "SelectList", selectOptions: ["active", "inactive"] },
    ],
  });
  console.log("   ✅ Teams");

  // Agents table
  await codaRequest("POST", `/docs/${doc.id}/tables`, {
    name: "Agents",
    pageId: pageIds["Agents"],
    columns: [
      { name: "Agent Name", type: "String" },
      {
        name: "Type",
        type: "SelectList",
        selectOptions: ["triage", "twin", "operator", "orchestrator"],
      },
      { name: "Status", type: "SelectList", selectOptions: ["active", "inactive", "error"] },
      { name: "Last Active", type: "Date" },
      { name: "Memory Writes", type: "Number" },
    ],
  });
  console.log("   ✅ Agents");

  // Audit Log table
  await codaRequest("POST", `/docs/${doc.id}/tables`, {
    name: "Audit Log",
    pageId: pageIds["Admin"],
    columns: [
      { name: "Action", type: "String" },
      { name: "User", type: "String" },
      { name: "Target", type: "String" },
      { name: "Details", type: "String" },
      { name: "Timestamp", type: "Date" },
    ],
  });
  console.log("   ✅ Audit Log\n");

  // Step 4: Summary
  console.log("═══════════════════════════════════════════════════════════════");
  console.log("✅ IntegrateWise Control Surface template created successfully!");
  console.log("═══════════════════════════════════════════════════════════════\n");
  console.log(`📄 Document: https://coda.io/d/${doc.id}`);
  console.log(`📊 Tables:   7 (Book of Records, Book of Projects, Personal Memory,`);
  console.log(`             Triage Queue, Teams, Agents, Audit Log)`);
  console.log(`📑 Pages:    ${TEMPLATE.sections.length} (mirroring architecture layers)`);
  console.log("\n🔗 Install the IntegrateWise Control Surface pack to sync live data.");
  console.log("   Pack: https://coda.io/packs/integratewise-control-surface\n");
}

// ─── RUN ─────────────────────────────────────────────────────────────────────

createTemplate().catch(console.error);
