const R13_ALLOWED_PREFIXES = ["services/pipeline/", "services/spine/", "sql-migrations/"];
const R13_SQL_PATTERN =
  /(INSERT\s+(?:OR\s+\w+\s+)?INTO|REPLACE\s+INTO|UPDATE|DELETE\s+FROM|MERGE\s+INTO|UPSERT\s+INTO|UPSERT)\s+(spine_entities|spine_relationships|spine_timeline|spine_entity_resolution)/i;
const R13_EDGE_MARKER = "EDGE_PROJECTION_WRITE";
const R13_WRITER_MARKER = "CANONICAL_SPINE_WRITER";

/** @param {string} rel Path relative to repo root */
export function collectR13ViolationsForFile(rel, content) {
  const violations = [];
  if (R13_ALLOWED_PREFIXES.some((p) => rel.startsWith(p))) return violations;
  if (/\.(test|spec)\.tsx?$/.test(rel)) return violations;
  if (/\/src\/test\//.test(rel)) return violations;
  const lines = content.split("\n");
  if (lines.slice(0, 120).some((l) => l.includes(R13_WRITER_MARKER))) return violations;
  lines.forEach((line, index) => {
    if (!R13_SQL_PATTERN.test(line)) return;
    const window = lines.slice(Math.max(0, index - 2), index + 2).join("\n");
    if (window.includes(R13_EDGE_MARKER)) return;
    violations.push(
      `${rel}:${index + 1}: canonical Spine SQL write outside governed writers without EDGE_PROJECTION_WRITE declaration: ${line.trim().slice(0, 90)}`
    );
  });
  return violations;
}
