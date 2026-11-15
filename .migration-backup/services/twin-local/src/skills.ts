/**
 * Skill Loader — loads from ~/.agents/skills/ and SpineWorkspace skill registry.
 * Skills provide domain context and governance rules to the agent.
 */

import { readFile } from "fs/promises";
import { join } from "path";

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  pack?: string;
  systemContext?: string;
  tools?: string[];
  governance?: {
    operations: ("read" | "write" | "blocked")[];
    approvalRequired?: boolean;
    riskLevel?: "low" | "medium" | "high" | "critical";
  };
}

// SpineWorkspace built-in skills
export const SPINEWORKSPACE_SKILLS: Record<string, SkillDefinition> = {
  "spine-schema": {
    id: "spine-schema",
    name: "Spine Schema",
    description: "Governed access to Spine schema, memory, and entity truth",
    pack: "core",
    systemContext: `You have access to the Spine schema layer. Spine is the canonical source of truth for entities, relationships, and organizational memory. Always read before writing. Respect entity boundaries and tenancy.`,
  },
  ooda: {
    id: "ooda",
    name: "OODA Loop",
    description: "Four-Button action grammar — Observe, Orient, Decide, Act",
    pack: "core",
    systemContext: `You operate using the OODA loop: OBSERVE (gather context), ORIENT (synthesize patterns), DECIDE (choose action with reasoning), ACT (execute precisely). Always complete Observe and Orient before Decide and Act.`,
  },
  "mcp-pool": {
    id: "mcp-pool",
    name: "MCP Pool",
    description: "Internal capability registry and MCP service routing",
    pack: "mcp",
    systemContext: `You can access the MCP capability pool for dynamic tool discovery and capability-based routing to connected services.`,
    tools: ["mcp-discover", "mcp-invoke"],
  },
  "continuity-fabric": {
    id: "continuity-fabric",
    name: "Continuity Fabric",
    description: "Organizational continuity — context, memory, and handoffs",
    pack: "core",
    systemContext: `The Continuity Fabric maintains operational continuity across sessions and agents. Memory is structured (working, episodic, semantic). Every interaction is a continuity container.`,
  },
};

export class SkillRegistry {
  private skills = new Map<string, SkillDefinition>();
  private active = new Set<string>();

  constructor() {
    for (const [id, skill] of Object.entries(SPINEWORKSPACE_SKILLS)) {
      this.skills.set(id, skill);
    }
  }

  register(skill: SkillDefinition): void {
    this.skills.set(skill.id, skill);
  }

  activate(skillId: string): boolean {
    if (!this.skills.has(skillId)) return false;
    this.active.add(skillId);
    return true;
  }

  deactivate(skillId: string): void {
    this.active.delete(skillId);
  }

  list(): SkillDefinition[] {
    return Array.from(this.skills.values());
  }

  listActive(): SkillDefinition[] {
    return Array.from(this.active)
      .map((id) => this.skills.get(id)!)
      .filter(Boolean);
  }

  getSystemContext(): string {
    const contexts = this.listActive()
      .filter((s) => s.systemContext)
      .map((s) => `### ${s.name}\n${s.systemContext}`);
    return contexts.join("\n\n");
  }

  async loadFromDisk(skillName: string): Promise<boolean> {
    try {
      const home = process.env.HOME || "";
      const skillPath = join(home, ".agents", "skills", skillName, "SKILL.md");
      const content = await readFile(skillPath, "utf-8");
      this.register({
        id: skillName,
        name: skillName,
        description: `Loaded from ~/.agents/skills/${skillName}`,
        systemContext: content.slice(0, 2000),
        pack: "local",
      });
      return true;
    } catch {
      return false;
    }
  }
}

export const skills = new SkillRegistry();
