import type { OperationalTemplate, TemplateActionResult, TemplateInstance } from "./types";
import { getTemplateRegistry } from "./definitions";
import { resolveTemplateActionCapability } from "./action-dispatch";
import {
  GatewayTemplateInstanceStore,
  InMemoryTemplateInstanceStore,
  type TemplateInstanceStore,
} from "./store";

function defaultStore(): TemplateInstanceStore {
  if (typeof window === "undefined") {
    return new InMemoryTemplateInstanceStore();
  }
  return new GatewayTemplateInstanceStore();
}

export class TemplateManager {
  private registry = getTemplateRegistry();
  private store: TemplateInstanceStore;
  private cache: Map<string, TemplateInstance> = new Map();

  constructor(store?: TemplateInstanceStore) {
    this.store = store ?? defaultStore();
  }

  getTemplate(id: string): OperationalTemplate | undefined {
    return this.registry.getTemplate(id);
  }

  getAllTemplates(): OperationalTemplate[] {
    return this.registry.templates;
  }

  getTemplatesByDepartment(department: string): OperationalTemplate[] {
    return this.registry.getTemplatesByDepartment(department);
  }

  searchTemplates(query: string): OperationalTemplate[] {
    return this.registry.searchTemplates(query);
  }

  async createInstance(
    templateId: string,
    userId: string,
    initialData: Record<string, unknown> = {}
  ): Promise<TemplateInstance | null> {
    const template = this.getTemplate(templateId);
    if (!template) return null;

    const instance = await this.store.create(templateId, userId, initialData);
    if (instance) this.cache.set(instance.id, instance);
    return instance;
  }

  async getInstance(instanceId: string): Promise<TemplateInstance | undefined> {
    const cached = this.cache.get(instanceId);
    if (cached) return cached;
    const instance = await this.store.get(instanceId);
    if (instance) this.cache.set(instance.id, instance);
    return instance ?? undefined;
  }

  async updateInstance(
    instanceId: string,
    updates: Partial<Record<string, unknown>>
  ): Promise<TemplateInstance | null> {
    const updated = await this.store.update(instanceId, updates);
    if (updated) this.cache.set(instanceId, updated);
    return updated;
  }

  async activateInstance(instanceId: string): Promise<TemplateInstance | null> {
    const activated = await this.store.activate(instanceId);
    if (activated) this.cache.set(instanceId, activated);
    return activated;
  }

  async archiveInstance(instanceId: string): Promise<TemplateInstance | null> {
    const archived = await this.store.archive(instanceId);
    if (archived) this.cache.set(instanceId, archived);
    return archived;
  }

  async listInstances(templateId?: string): Promise<TemplateInstance[]> {
    const instances = await this.store.list(templateId);
    for (const instance of instances) this.cache.set(instance.id, instance);
    return instances;
  }

  async getInstancesByTemplate(templateId: string): Promise<TemplateInstance[]> {
    const instances = await this.store.list(templateId);
    return instances.filter((instance) => instance.status !== "archived");
  }

  async getActiveInstances(): Promise<TemplateInstance[]> {
    const instances = await this.store.list(undefined, "active");
    return instances;
  }

  getTemplateField(templateId: string, sectionId: string, fieldId: string) {
    const template = this.getTemplate(templateId);
    if (!template) return null;

    const section = template.sections.find((s) => s.id === sectionId);
    if (!section) return null;

    return section.fields.find((f) => f.id === fieldId) || null;
  }

  getTemplateActions(templateId: string) {
    const template = this.getTemplate(templateId);
    return template?.actions || [];
  }

  async executeAction(
    templateId: string,
    instanceId: string,
    actionId: string,
    context: Record<string, unknown> = {}
  ): Promise<TemplateActionResult> {
    const template = this.getTemplate(templateId);
    const instance = await this.getInstance(instanceId);

    if (!template || !instance) {
      return { success: false, error: "Template or instance not found" };
    }

    const action = template.actions.find((candidate) => candidate.id === actionId);
    if (!action) {
      return { success: false, error: "Action not found" };
    }

    const capabilityId = resolveTemplateActionCapability(action, actionId);
    if (!capabilityId) {
      return {
        success: false,
        error: "NOT_WIRED",
        action: action.name,
        message:
          "Template action has no governed capability mapping; no execution was performed.",
      };
    }

    const dispatch = await this.store.executeAction(templateId, instanceId, actionId, capabilityId, {
      ...context,
      template,
      instance,
      action,
      data: instance.data,
    });

    const httpStatus = typeof dispatch.httpStatus === "number" ? dispatch.httpStatus : 500;
    const success = dispatch.success === true && httpStatus < 400;

    return {
      success,
      error: success ? undefined : String(dispatch.error ?? "capability_dispatch_failed"),
      action: action.name,
      capabilityId,
      governance: dispatch.governance,
      message: success
        ? "Capability plan prepared through governed dispatch."
        : "Governed capability dispatch did not complete successfully.",
    };
  }

  async getDashboardData(department: string) {
    const templates = this.getTemplatesByDepartment(department);
    const instances = (
      await Promise.all(templates.map((template) => this.getInstancesByTemplate(template.id)))
    ).flat();

    return {
      department,
      totalTemplates: templates.length,
      activeInstances: instances.filter((instance) => instance.status === "active").length,
      totalInstances: instances.length,
      templates: await Promise.all(
        templates.map(async (template) => ({
          id: template.id,
          name: template.name,
          icon: template.icon,
          instances: (await this.getInstancesByTemplate(template.id)).length,
        }))
      ),
    };
  }
}

export const templateManager = new TemplateManager();
