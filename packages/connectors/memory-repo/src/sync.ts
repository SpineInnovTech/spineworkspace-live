import * as fs from "node:fs";
import * as path from "node:path";
import * as dotenv from "dotenv";

dotenv.config();

const VAULT_PATH = process.env.VAULT_PATH || "/Users/nirmal/Github/IntegrateWise - Memory";
// Note: Changed from workers.dev to custom domain for pipeline per deployment setup
const PIPELINE_URL = process.env.PIPELINE_URL || "https://pipeline.integratewise.ai";
const TENANT_ID = process.env.TENANT_ID || "default-tenant-id";
const API_KEY = process.env.PIPELINE_API_KEY || "";

interface MemoryDocument {
  id: string;
  path: string;
  category: string;
  topic: string;
  content: string;
  version: string;
  author: string;
  governanceState: string;
  lastModified: string;
  sizeBytes: number;
}

function parseMetadata(content: string, key: string): string | null {
  const lines = content.split("\n").slice(0, 15);
  const regex = new RegExp(`(?:^|>|\\*|-)\\s*${key}\\s*:\\s*(.+)`, "i");
  for (const line of lines) {
    const match = line.match(regex);
    if (match) {
      return match[1].trim().replace(/^['"\`]+|['"\`]+$/g, "");
    }
  }
  return null;
}

function scanVault(vaultPath: string): MemoryDocument[] {
  const documents: MemoryDocument[] = [];
  if (!fs.existsSync(vaultPath)) {
    throw new Error(`Vault path not found: ${vaultPath}`);
  }

  const scanDirectory = (dirPath: string) => {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "dist") {
        continue;
      }

      if (entry.isDirectory()) {
        scanDirectory(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".md") && entry.name !== "README.md" && entry.name !== "SEED_MANIFEST.md") {
        try {
          const stats = fs.statSync(fullPath);
          const content = fs.readFileSync(fullPath, "utf-8");
          
          const relativePath = path.relative(vaultPath, fullPath);
          const relativeDir = path.dirname(relativePath);
          const category = relativeDir === "." ? "Uncategorized" : relativeDir;
          
          const topic = path.basename(entry.name, ".md");
          const version = parseMetadata(content, "version") || "1.0.0";
          const author = parseMetadata(content, "author") || "nirmal@integratewise.ai";
          const governanceState = parseMetadata(content, "status") || "approved";

          documents.push({
            // Generating deterministic ID based on the file path
            id: `mem-${Buffer.from(relativePath).toString("base64url")}`,
            path: fullPath,
            category,
            topic,
            content,
            version,
            author,
            governanceState,
            lastModified: stats.mtime.toISOString(),
            sizeBytes: stats.size,
          });
        } catch (err) {
          console.error(`Failed to parse document ${entry.name}:`, err);
        }
      }
    }
  };

  scanDirectory(vaultPath);
  return documents;
}

async function syncToPipeline(documents: MemoryDocument[]) {
  const endpoint = `${PIPELINE_URL}/v1/spine/org_memory`;
  
  // Pipeline maps these directly into the org_memory table columns + metadata JSONB column
  const entities = documents.map(doc => ({
    entity_type: "org_memory",
    name: doc.topic,
    source: "memory-repo",
    source_id: doc.id,
    data: {
      id: doc.id, // Primary Key
      category: doc.category,
      key: doc.topic,
      content: doc.content,
      governance_state: doc.governanceState,
      metadata: { // Saved as JSON B
        path: doc.path,
        version: doc.version,
        author: doc.author,
        last_modified: doc.lastModified,
        size_bytes: doc.sizeBytes
      }
    }
  }));

  console.log(`Syncing ${entities.length} documents to ${endpoint}...`);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": TENANT_ID,
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        tenant_id: TENANT_ID,
        entities: entities
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Failed to sync. Status: ${response.status} ${errText}`);
    } else {
      const data = await response.json();
      console.log("Sync successful!", data);
    }
  } catch (error) {
    console.error("Error connecting to pipeline API:", error);
  }
}

async function run() {
  console.log(`Scanning vault at ${VAULT_PATH}...`);
  const docs = scanVault(VAULT_PATH);
  console.log(`Found ${docs.length} markdown documents.`);
  await syncToPipeline(docs);
}

run().catch(console.error);
