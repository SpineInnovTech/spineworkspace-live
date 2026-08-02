#!/usr/bin/env -S npx tsx

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

interface ResourceBinding {
  binding: string;
  database_name?: string;
  database_id?: string;
  namespace_id?: string;
  index_id?: string;
  bucket_name?: string;
  environment: string;
  service: string;
}

interface Violation {
  type: "shared_id" | "placeholder_id" | "empty_id";
  severity: "critical" | "error" | "warning";
  resource: string;
  service: string;
  details: string;
}

interface ServiceAudit {
  service: string;
  violations: Violation[];
  bindings: ResourceBinding[];
}

const PLACEHOLDER_PATTERNS = [
  /placeholder/i,
  /your-id-here/i,
  /xxx/i,
  /example/i,
];

function simpleTomlParse(content: string): any {
  const result: any = {};
  const lines = content.split("\n");
  let currentArray: any[] = [];
  let inArray = false;
  let currentEnv: string | null = null;
  let currentArrayName: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#") || trimmed === "") continue;

    const sectionMatch = trimmed.match(/^\[([^\]]+)\]$/);
    if (sectionMatch) {
      const section = sectionMatch[1];
      const envMatch = section.match(/^env\.(.+)$/);
      if (envMatch) {
        currentEnv = envMatch[1];
        if (!result[currentEnv]) result[currentEnv] = {};
      } else {
        currentEnv = null;
      }
      inArray = false;
      currentArray = [];
      currentArrayName = null;
      continue;
    }

    const arrayMatch = trimmed.match(/^\[\[([^\]]+)\]\]$/);
    if (arrayMatch) {
      inArray = true;
      currentArray = [];
      currentArrayName = arrayMatch[1];
      const parts = currentArrayName.split(".");
      let target: any = result;

      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        if (part === "env" && i === 0) continue;
        if (part === "test" || part === "prod" || part === "dev") {
          currentEnv = part;
          if (!target[currentEnv]) target[currentEnv] = {};
          target = target[currentEnv];
        } else {
          if (!target[part]) target[part] = [];
          target = target[part];
        }
      }

      const finalPart = parts[parts.length - 1];
      if (!target[finalPart]) target[finalPart] = [];
      target[finalPart].push(currentArray);
      continue;
    }

    const kvMatch = trimmed.match(/^(\w+)\s*=\s*"([^"]*)"$/);
    if (kvMatch) {
      const key = kvMatch[1];
      const value = kvMatch[2];
      if (inArray && currentArray) {
        currentArray[key] = value;
      } else {
        const target = currentEnv ? result[currentEnv] : result;
        target[key] = value;
      }
    }
  }

  return result;
}

function extractBindings(
  toml: any,
  serviceName: string,
  environment: string
): ResourceBinding[] {
  const bindings: ResourceBinding[] = [];
  const target = environment === "default" ? toml : toml[environment] || {};

  const d1Databases = toml.d1_databases || target.d1_databases || [];
  for (const db of d1Databases) {
    bindings.push({
      binding: db.binding,
      database_name: db.database_name,
      database_id: db.database_id,
      environment,
      service: serviceName,
    });
  }

  const kvNamespaces = toml.kv_namespaces || target.kv_namespaces || [];
  for (const kv of kvNamespaces) {
    bindings.push({
      binding: kv.binding,
      namespace_id: kv.id,
      environment,
      service: serviceName,
    });
  }

  const r2Buckets = toml.r2_buckets || target.r2_buckets || [];
  for (const r2 of r2Buckets) {
    bindings.push({
      binding: r2.binding,
      bucket_name: r2.bucket_name,
      environment,
      service: serviceName,
    });
  }

  return bindings;
}

function detectViolations(audit: ServiceAudit): Violation[] {
  const violations: Violation[] = [];
  const { bindings, service } = audit;

  const byDatabaseId = new Map<string, ResourceBinding[]>();
  const byNamespaceId = new Map<string, ResourceBinding[]>();
  const byBucketName = new Map<string, ResourceBinding[]>();

  for (const binding of bindings) {
    if (binding.database_id) {
      const key = binding.database_id;
      if (!byDatabaseId.has(key)) byDatabaseId.set(key, []);
      byDatabaseId.get(key)!.push(binding);
    }
    if (binding.namespace_id) {
      const key = binding.namespace_id;
      if (!byNamespaceId.has(key)) byNamespaceId.set(key, []);
      byNamespaceId.get(key)!.push(binding);
    }
    if (binding.bucket_name) {
      const key = binding.bucket_name;
      if (!byBucketName.has(key)) byBucketName.set(key, []);
      byBucketName.get(key)!.push(binding);
    }
  }

  for (const [id, resourceBindings] of byDatabaseId) {
    const environments = new Set(resourceBindings.map((b) => b.environment));
    if (environments.size > 1) {
      violations.push({
        type: "shared_id",
        severity: "critical",
        resource: `D1 database ${id}`,
        service,
        details: `Shared across environments: ${Array.from(environments).join(", ")}`,
      });
    }
  }

  for (const [id, resourceBindings] of byNamespaceId) {
    const environments = new Set(resourceBindings.map((b) => b.environment));
    if (environments.size > 1) {
      violations.push({
        type: "shared_id",
        severity: "critical",
        resource: `KV namespace ${id}`,
        service,
        details: `Shared across environments: ${Array.from(environments).join(", ")}`,
      });
    }
  }

  for (const [name, resourceBindings] of byBucketName) {
    const environments = new Set(resourceBindings.map((b) => b.environment));
    if (environments.size > 1) {
      violations.push({
        type: "shared_id",
        severity: "critical",
        resource: `R2 bucket ${name}`,
        service,
        details: `Shared across environments: ${Array.from(environments).join(", ")}`,
      });
    }
  }

  for (const binding of bindings) {
    if (binding.database_id) {
      const id = binding.database_id.toLowerCase();
      if (PLACEHOLDER_PATTERNS.some((p) => p.test(id))) {
        violations.push({
          type: "placeholder_id",
          severity: "error",
          resource: `D1 database ${binding.binding}`,
          service,
          details: `Placeholder ID: ${binding.database_id}`,
        });
      }
      if (!binding.database_id) {
        violations.push({
          type: "empty_id",
          severity: "error",
          resource: `D1 database ${binding.binding}`,
          service,
          details: "Missing database_id",
        });
      }
    }

    if (binding.namespace_id) {
      const id = binding.namespace_id.toLowerCase();
      if (PLACEHOLDER_PATTERNS.some((p) => p.test(id))) {
        violations.push({
          type: "placeholder_id",
          severity: "error",
          resource: `KV namespace ${binding.binding}`,
          service,
          details: `Placeholder ID: ${binding.namespace_id}`,
        });
      }
      if (!binding.namespace_id) {
        violations.push({
          type: "empty_id",
          severity: "error",
          resource: `KV namespace ${binding.binding}`,
          service,
          details: "Missing namespace_id",
        });
      }
    }
  }

  return violations;
}

function auditDirectory(root: string, label: string): ServiceAudit[] {
  const audits: ServiceAudit[] = [];
  let entries: { name: string; isDirectory: boolean }[] = [];

  try {
    entries = readdirSync(root, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => ({ name: dirent.name, isDirectory: true }));
  } catch {
    return audits;
  }

  for (const entry of entries) {
    const tomlPath = join(root, entry.name, "wrangler.toml");
    try {
      const content = readFileSync(tomlPath, "utf-8");
      const toml = simpleTomlParse(content);
      if (!toml) continue;

      const bindings: ResourceBinding[] = [];
      const environments = ["default", "test", "prod"];
      for (const env of environments) {
        bindings.push(...extractBindings(toml, entry.name, env));
      }

      audits.push({
        service: `${label}/${entry.name}`,
        violations: detectViolations({ service: entry.name, violations: [], bindings }),
        bindings,
      });
    } catch {
      // skip missing or unreadable wrangler.toml
    }
  }

  return audits;
}

function main() {
  const repoRoot = process.cwd();
  const serviceAudits = auditDirectory(join(repoRoot, "services"), "services");
  const packageAudits = auditDirectory(join(repoRoot, "packages"), "packages");

  const audits = [...serviceAudits, ...packageAudits];
  const allViolations = audits.flatMap((a) => a.violations);

  console.log("🔍 Resource Isolation Audit Results\n");
  console.log("=".repeat(80));

  let criticalCount = 0;
  let errorCount = 0;
  let warningCount = 0;

  for (const audit of audits) {
    if (audit.violations.length === 0) continue;

    console.log(`\n📦 Service: ${audit.service}`);
    console.log("-".repeat(80));

    for (const violation of audit.violations) {
      const emoji =
        violation.severity === "critical"
          ? "🚨"
          : violation.severity === "error"
            ? "❌"
            : "⚠️";
      console.log(`${emoji} ${violation.type.toUpperCase()}: ${violation.resource}`);
      console.log(`   Details: ${violation.details}`);

      if (violation.severity === "critical") criticalCount++;
      else if (violation.severity === "error") errorCount++;
      else warningCount++;
    }
  }

  console.log("\n" + "=".repeat(80));
  console.log("📊 Summary:");
  console.log(`   Critical: ${criticalCount}`);
  console.log(`   Errors: ${errorCount}`);
  console.log(`   Warnings: ${warningCount}`);
  console.log(`   Total Violations: ${allViolations.length}`);

  if (criticalCount > 0 || errorCount > 0) {
    console.log(
      "\n❌ DEPLOYMENT BLOCKED: Fix critical and error violations before release."
    );
    process.exit(1);
  } else if (warningCount > 0) {
    console.log("\n⚠️  Warnings present: Review before release.");
    process.exit(0);
  } else {
    console.log("\n✅ No resource isolation violations detected.");
    process.exit(0);
  }
}

main();
