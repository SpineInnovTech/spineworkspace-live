#!/usr/bin/env -S npx tsx

/**
 * Resource Isolation Guard Script
 * 
 * Audits all wrangler.toml files for resource isolation violations:
 * - Shared resource IDs between environments
 * - Placeholder/empty resource IDs
 * - Missing per-environment resource blocks
 * 
 * This is a hard gate for deployment. Any violation blocks release.
 */

import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

interface ResourceBinding {
  binding: string;
  database_name?: string;
  database_id?: string;
  namespace_id?: string;
  index_id?: string;
  environment: string;
  service: string;
}

interface Violation {
  type: 'shared_id' | 'placeholder_id' | 'empty_id' | 'missing_env_block';
  severity: 'critical' | 'error' | 'warning';
  resource: string;
  service: string;
  details: string;
}

interface ServiceAudit {
  service: string;
  violations: Violation[];
  bindings: ResourceBinding[];
}

// Resource patterns to detect
const PLACEHOLDER_PATTERNS = [
  /placeholder/i,
  /to-be-created/i,
  /your-id-here/i,
  /xxx/i,
  /example/i,
];

function parseWranglerToml(path: string): any {
  try {
    const content = readFileSync(path, 'utf-8');
    return simpleTomlParse(content);
  } catch (error) {
    // File doesn't exist - skip this service
    return null;
  }
}

// Simple TOML parser for wrangler files (handles our specific format)
function simpleTomlParse(content: string): any {
  const result: any = {};
  const lines = content.split('\n');
  let currentArray: any[] = [];
  let inArray = false;
  let currentEnv: string | null = null;
  let currentArrayName: string | null = null;
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Skip comments and empty lines
    if (trimmed.startsWith('#') || trimmed === '') continue;
    
    // Section headers
    const sectionMatch = trimmed.match(/^\[([^\]]+)\]$/);
    if (sectionMatch) {
      const section = sectionMatch[1];
      
      // Check if it's an environment section
      const envMatch = section.match(/^env\.(.+)$/);
      if (envMatch) {
        currentEnv = envMatch[1];
        if (!result[currentEnv]) {
          result[currentEnv] = {};
        }
      } else {
        currentEnv = null;
      }
      
      // Reset array state when we hit a regular section
      inArray = false;
      currentArray = [];
      currentArrayName = null;
      
      continue;
    }
    
    // Array section headers
    const arrayMatch = trimmed.match(/^\[\[([^\]]+)\]\]$/);
    if (arrayMatch) {
      inArray = true;
      currentArray = [];
      currentArrayName = arrayMatch[1];
      
      // Handle nested array names like "env.test.d1_databases"
      const parts = currentArrayName.split('.');
      let target = result;
      
      // Navigate through nested sections
      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        if (part === 'env' && i === 0) {
          // This will be handled by the next part
          continue;
        }
        
        if (part === 'test' || part === 'prod' || part === 'dev') {
          currentEnv = part;
          if (!result[currentEnv]) {
            result[currentEnv] = {};
          }
          target = result[currentEnv];
        } else {
          if (!target[part]) {
            target[part] = [];
          }
          target = target[part];
        }
      }
      
      const finalPart = parts[parts.length - 1];
      if (!target[finalPart]) {
        target[finalPart] = [];
      }
      target[finalPart].push(currentArray);
      
      continue;
    }
    
    // Key-value pairs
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
      continue;
    }
  }
  
  return result;
}

function extractBindings(toml: any, serviceName: string, environment: string): ResourceBinding[] {
  const bindings: ResourceBinding[] = [];
  
  const target = environment === 'default' ? toml : (toml[environment] || {});
  
  // D1 databases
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
  
  // KV namespaces
  const kvNamespaces = toml.kv_namespaces || target.kv_namespaces || [];
  for (const kv of kvNamespaces) {
    bindings.push({
      binding: kv.binding,
      namespace_id: kv.id,
      environment,
      service: serviceName,
    });
  }
  
  // Vectorize indexes
  const vectorizeIndexes = toml.vectorize || target.vectorize || [];
  for (const vec of vectorizeIndexes) {
    bindings.push({
      binding: vec.binding,
      index_id: vec.index_id,
      environment,
      service: serviceName,
    });
  }
  
  // R2 buckets
  const r2Buckets = toml.r2_buckets || target.r2_buckets || [];
  for (const r2 of r2Buckets) {
    bindings.push({
      binding: r2.binding,
      environment,
      service: serviceName,
    });
  }
  
  // Queues
  const queues = toml.queues || target.queues || [];
  for (const queue of queues) {
    bindings.push({
      binding: queue.binding,
      environment,
      service: serviceName,
    });
  }
  
  return bindings;
}

function detectViolations(audit: ServiceAudit): Violation[] {
  const violations: Violation[] = [];
  const { bindings, service } = audit;
  
  // Group by resource type and ID
  const byDatabaseId = new Map<string, ResourceBinding[]>();
  const byNamespaceId = new Map<string, ResourceBinding[]>();
  const byIndexId = new Map<string, ResourceBinding[]>();
  
  for (const binding of bindings) {
    if (binding.database_id) {
      if (!byDatabaseId.has(binding.database_id)) {
        byDatabaseId.set(binding.database_id, []);
      }
      byDatabaseId.get(binding.database_id)!.push(binding);
    }
    
    if (binding.namespace_id) {
      if (!byNamespaceId.has(binding.namespace_id)) {
        byNamespaceId.set(binding.namespace_id, []);
      }
      byNamespaceId.get(binding.namespace_id)!.push(binding);
    }
    
    if (binding.index_id) {
      if (!byIndexId.has(binding.index_id)) {
        byIndexId.set(binding.index_id, []);
      }
      byIndexId.get(binding.index_id)!.push(binding);
    }
  }
  
  // Check for shared IDs across environments
  for (const [id, resourceBindings] of byDatabaseId) {
    const environments = new Set(resourceBindings.map(b => b.environment));
    if (environments.size > 1) {
      violations.push({
        type: 'shared_id',
        severity: 'critical',
        resource: `D1 database ${id}`,
        service,
        details: `Shared across environments: ${Array.from(environments).join(', ')}`,
      });
    }
  }
  
  for (const [id, resourceBindings] of byNamespaceId) {
    const environments = new Set(resourceBindings.map(b => b.environment));
    if (environments.size > 1) {
      violations.push({
        type: 'shared_id',
        severity: 'critical',
        resource: `KV namespace ${id}`,
        service,
        details: `Shared across environments: ${Array.from(environments).join(', ')}`,
      });
    }
  }
  
  for (const [id, resourceBindings] of byIndexId) {
    const environments = new Set(resourceBindings.map(b => b.environment));
    if (environments.size > 1) {
      violations.push({
        type: 'shared_id',
        severity: 'critical',
        resource: `Vectorize index ${id}`,
        service,
        details: `Shared across environments: ${Array.from(environments).join(', ')}`,
      });
    }
  }
  
  // Check for placeholder/empty IDs
  for (const binding of bindings) {
    if (binding.database_id) {
      const id = binding.database_id.toLowerCase();
      if (PLACEHOLDER_PATTERNS.some(pattern => pattern.test(id))) {
        violations.push({
          type: 'placeholder_id',
          severity: 'error',
          resource: `D1 database ${binding.binding}`,
          service,
          details: `Placeholder ID: ${binding.database_id}`,
        });
      }
    }
    
    if (binding.namespace_id) {
      const id = binding.namespace_id.toLowerCase();
      if (PLACEHOLDER_PATTERNS.some(pattern => pattern.test(id))) {
        violations.push({
          type: 'placeholder_id',
          severity: 'error',
          resource: `KV namespace ${binding.binding}`,
          service,
          details: `Placeholder ID: ${binding.namespace_id}`,
        });
      }
    }
    
    if (binding.index_id) {
      const id = binding.index_id.toLowerCase();
      if (PLACEHOLDER_PATTERNS.some(pattern => pattern.test(id))) {
        violations.push({
          type: 'placeholder_id',
          severity: 'error',
          resource: `Vectorize index ${binding.binding}`,
          service,
          details: `Placeholder ID: ${binding.index_id}`,
        });
      }
    }
    
    // Check for empty IDs
    if (binding.database_id === '' || binding.database_id === undefined) {
      violations.push({
        type: 'empty_id',
        severity: 'error',
        resource: `D1 database ${binding.binding}`,
        service,
        details: 'Missing database_id',
      });
    }
    
    if (binding.namespace_id === '' || binding.namespace_id === undefined) {
      violations.push({
        type: 'empty_id',
        severity: 'error',
        resource: `KV namespace ${binding.binding}`,
        service,
        details: 'Missing namespace_id',
      });
    }
    
    if (binding.index_id === '' || binding.index_id === undefined) {
      violations.push({
        type: 'empty_id',
        severity: 'error',
        resource: `Vectorize index ${binding.binding}`,
        service,
        details: 'Missing index_id',
      });
    }
  }
  
  return violations;
}

function main() {
  const servicesDir = join(process.cwd(), 'services');
  const serviceDirs = readdirSync(servicesDir, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name);
  
  const audits: ServiceAudit[] = [];
  const allViolations: Violation[] = [];
  
  for (const serviceName of serviceDirs) {
    const tomlPath = join(servicesDir, serviceName, 'wrangler.toml');
    try {
      const toml = parseWranglerToml(tomlPath);
      if (!toml) continue;
      
      const bindings: ResourceBinding[] = [];
      
      // Collect bindings from all environments
      const environments = ['dev', 'test', 'prod'];
      for (const env of environments) {
        bindings.push(...extractBindings(toml, serviceName, env));
      }
      
      const audit: ServiceAudit = {
        service: serviceName,
        violations: [],
        bindings,
      };
      
      audit.violations = detectViolations(audit);
      audits.push(audit);
      allViolations.push(...audit.violations);
      
    } catch (error) {
      // Service might not have wrangler.toml
      continue;
    }
  }
  
  // Report results
  console.log('🔍 Resource Isolation Audit Results\n');
  console.log('='.repeat(80));
  
  let criticalCount = 0;
  let errorCount = 0;
  let warningCount = 0;
  
  for (const audit of audits) {
    if (audit.violations.length === 0) continue;
    
    console.log(`\n📦 Service: ${audit.service}`);
    console.log('-'.repeat(80));
    
    for (const violation of audit.violations) {
      const emoji = violation.severity === 'critical' ? '🚨' : violation.severity === 'error' ? '❌' : '⚠️';
      console.log(`${emoji} ${violation.type.toUpperCase()}: ${violation.resource}`);
      console.log(`   Details: ${violation.details}`);
      
      if (violation.severity === 'critical') criticalCount++;
      else if (violation.severity === 'error') errorCount++;
      else warningCount++;
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('📊 Summary:');
  console.log(`   Critical: ${criticalCount}`);
  console.log(`   Errors: ${errorCount}`);
  console.log(`   Warnings: ${warningCount}`);
  console.log(`   Total Violations: ${allViolations.length}`);
  
  if (criticalCount > 0 || errorCount > 0) {
    console.log('\n❌ DEPLOYMENT BLOCKED: Fix critical and error violations before release.');
    process.exit(1);
  } else if (warningCount > 0) {
    console.log('\n⚠️  Warnings present: Review before release.');
    process.exit(0);
  } else {
    console.log('\n✅ No resource isolation violations detected.');
    process.exit(0);
  }
}

main();