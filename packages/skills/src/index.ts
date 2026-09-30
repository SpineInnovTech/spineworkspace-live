/**
 * @spineworkspace/skills
 *
 * SpineWorkspace agent skills — governed access to Spine, OODA, MCP, Auth, Projections, Canvas.
 *
 * Each skill defines:
 * - Operations (read, write, blocked)
 * - Governance rules
 * - MCP dependencies
 * - Silence model
 * - Key invariants
 *
 * Skills are bundled into packs for agent configuration:
 * - core: spine-schema, ooda, projection-surface, agent-roles, hermes-twin-runtime
 * - auth: one-auth, host-connectors
 * - mcp: mcp-pool
 * - canvas: jsonb-canvas, projection-surface
 * - full: all skills
 */

export const SKILLS = {
  "spine-schema": {
    id: "spine-schema",
    version: "1.0.0",
    pack: "core",
    description: "Governed read/write access to Spine schema, memory, and entity truth",
  },
  ooda: {
    id: "ooda",
    version: "1.0.0",
    pack: "core",
    description: "Four-Button action grammar — Observe, Orient, Decide, Act",
  },
  "mcp-pool": {
    id: "mcp-pool",
    version: "1.0.0",
    pack: "mcp",
    description: "Internal capability registry and routing between MCP services",
  },
  "one-auth": {
    id: "one-auth",
    version: "1.0.0",
    pack: "auth",
    description: "Single ecosystem entry — host-controlled identity and connector authorization",
  },
  "host-connectors": {
    id: "host-connectors",
    version: "1.0.0",
    pack: "auth",
    description: "Connector projections from host — once connected, available everywhere",
  },
  "projection-surface": {
    id: "projection-surface",
    version: "1.0.0",
    pack: "core",
    description: "How surfaces are projected from Spine truth — SharedWorkbench is the sole output",
  },
  "jsonb-canvas": {
    id: "jsonb-canvas",
    version: "1.0.0",
    pack: "canvas",
    description: "Canvas rendering of JSONB-defined block vocabulary",
  },
  "agent-roles": {
    id: "agent-roles",
    version: "1.0.0",
    pack: "core",
    description: "Well-defined roles and responsibilities for all SpineWorkspace agents",
  },
  "hermes-twin-runtime": {
    id: "hermes-twin-runtime",
    version: "1.0.0",
    pack: "core",
    description:
      "Configure Hermes Agent as the sole Twin runtime while preserving IW continuity, capability, auth, governance, and reconciliation boundaries",
  },
} as const;

export const PACKS = {
  core: {
    name: "@spineworkspace/skill-pack-core",
    skills: [
      "spine-schema",
      "ooda",
      "projection-surface",
      "agent-roles",
      "hermes-twin-runtime",
    ],
  },
  auth: {
    name: "@spineworkspace/skill-pack-auth",
    skills: ["one-auth", "host-connectors"],
  },
  mcp: {
    name: "@spineworkspace/skill-pack-mcp",
    skills: ["mcp-pool"],
  },
  canvas: {
    name: "@spineworkspace/skill-pack-canvas",
    skills: ["jsonb-canvas", "projection-surface"],
  },
  full: {
    name: "@spineworkspace/skill-pack-full",
    skills: [
      "spine-schema",
      "ooda",
      "mcp-pool",
      "one-auth",
      "host-connectors",
      "projection-surface",
      "jsonb-canvas",
      "agent-roles",
      "hermes-twin-runtime",
    ],
  },
} as const;

export type SkillId = keyof typeof SKILLS;
export type PackId = keyof typeof PACKS;

export function getSkill(id: SkillId) {
  return SKILLS[id];
}

export function getPack(id: PackId) {
  return PACKS[id];
}

export function getPackSkills(packId: PackId): SkillId[] {
  return [...PACKS[packId].skills];
}

export function getSkillPacks(skillId: SkillId): PackId[] {
  return (Object.entries(PACKS) as [PackId, (typeof PACKS)[PackId]][])
    .filter(([, pack]) => pack.skills.includes(skillId))
    .map(([id]) => id);
}
