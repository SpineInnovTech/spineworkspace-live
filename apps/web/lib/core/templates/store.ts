import type { TemplateInstance } from "./types";

export interface TemplateInstanceStore {
  list(templateId?: string, status?: TemplateInstance["status"]): Promise<TemplateInstance[]>;
  get(instanceId: string): Promise<TemplateInstance | null>;
  create(
    templateId: string,
    userId: string,
    initialData?: Record<string, unknown>
  ): Promise<TemplateInstance | null>;
  update(instanceId: string, updates: Record<string, unknown>): Promise<TemplateInstance | null>;
  activate(instanceId: string): Promise<TemplateInstance | null>;
  archive(instanceId: string): Promise<TemplateInstance | null>;
  executeAction(
    templateId: string,
    instanceId: string,
    actionId: string,
    capabilityId: string,
    input?: Record<string, unknown>
  ): Promise<Record<string, unknown>>;
}

type ApiInstance = {
  id: string;
  templateId: string;
  tenantId: string;
  workspaceId: string;
  templateVersion: number;
  policySnapshotId: string;
  projectionBindings: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  data: Record<string, unknown>;
  status: TemplateInstance["status"];
};

function toInstance(record: ApiInstance): TemplateInstance {
  return {
    id: record.id,
    templateId: record.templateId,
    tenantId: record.tenantId,
    workspaceId: record.workspaceId,
    templateVersion: record.templateVersion,
    policySnapshotId: record.policySnapshotId,
    projectionBindings: record.projectionBindings,
    createdAt: new Date(record.createdAt),
    updatedAt: new Date(record.updatedAt),
    createdBy: record.createdBy,
    data: record.data,
    status: record.status,
  };
}

async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
}

export class GatewayTemplateInstanceStore implements TemplateInstanceStore {
  constructor(private readonly basePath = "/api/workbench/template-instances") {}

  async list(templateId?: string, status?: TemplateInstance["status"]): Promise<TemplateInstance[]> {
    const params = new URLSearchParams();
    if (templateId) params.set("templateId", templateId);
    if (status) params.set("status", status);
    const suffix = params.toString() ? `?${params.toString()}` : "";
    const response = await apiFetch(`${this.basePath}${suffix}`);
    if (!response.ok) return [];
    const body = (await response.json()) as { instances?: ApiInstance[] };
    return (body.instances ?? []).map(toInstance);
  }

  async get(instanceId: string): Promise<TemplateInstance | null> {
    const response = await apiFetch(`${this.basePath}/${encodeURIComponent(instanceId)}`);
    if (!response.ok) return null;
    const body = (await response.json()) as { instance?: ApiInstance };
    return body.instance ? toInstance(body.instance) : null;
  }

  async create(
    templateId: string,
    userId: string,
    initialData: Record<string, unknown> = {}
  ): Promise<TemplateInstance | null> {
    const response = await apiFetch(this.basePath, {
      method: "POST",
      body: JSON.stringify({ templateId, initialData, createdBy: userId }),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { instance?: ApiInstance };
    return body.instance ? toInstance(body.instance) : null;
  }

  async update(instanceId: string, updates: Record<string, unknown>): Promise<TemplateInstance | null> {
    const response = await apiFetch(`${this.basePath}/${encodeURIComponent(instanceId)}`, {
      method: "PATCH",
      body: JSON.stringify({ data: updates }),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { instance?: ApiInstance };
    return body.instance ? toInstance(body.instance) : null;
  }

  async activate(instanceId: string): Promise<TemplateInstance | null> {
    const response = await apiFetch(
      `${this.basePath}/${encodeURIComponent(instanceId)}?transition=activate`,
      { method: "POST" }
    );
    if (!response.ok) return null;
    const body = (await response.json()) as { instance?: ApiInstance };
    return body.instance ? toInstance(body.instance) : null;
  }

  async archive(instanceId: string): Promise<TemplateInstance | null> {
    const response = await apiFetch(
      `${this.basePath}/${encodeURIComponent(instanceId)}?transition=archive`,
      { method: "POST" }
    );
    if (!response.ok) return null;
    const body = (await response.json()) as { instance?: ApiInstance };
    return body.instance ? toInstance(body.instance) : null;
  }

  async executeAction(
    templateId: string,
    instanceId: string,
    actionId: string,
    capabilityId: string,
    input: Record<string, unknown> = {}
  ): Promise<Record<string, unknown>> {
    const response = await apiFetch(
      `${this.basePath}/${encodeURIComponent(instanceId)}/actions/${encodeURIComponent(actionId)}/execute`,
      {
        method: "POST",
        body: JSON.stringify({ capabilityId, input: { ...input, templateId } }),
      }
    );
    const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    return { ...body, httpStatus: response.status };
  }
}

export class InMemoryTemplateInstanceStore implements TemplateInstanceStore {
  private instances = new Map<string, TemplateInstance>();

  async list(templateId?: string, status?: TemplateInstance["status"]): Promise<TemplateInstance[]> {
    return Array.from(this.instances.values()).filter((instance) => {
      if (templateId && instance.templateId !== templateId) return false;
      if (status && instance.status !== status) return false;
      return true;
    });
  }

  async get(instanceId: string): Promise<TemplateInstance | null> {
    return this.instances.get(instanceId) ?? null;
  }

  async create(
    templateId: string,
    userId: string,
    initialData: Record<string, unknown> = {}
  ): Promise<TemplateInstance | null> {
    const now = new Date();
    const instance: TemplateInstance = {
      id: `instance-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      templateId,
      createdAt: now,
      updatedAt: now,
      createdBy: userId,
      data: initialData,
      status: "draft",
      templateVersion: 1,
      policySnapshotId: "local",
      projectionBindings: [],
    };
    this.instances.set(instance.id, instance);
    return instance;
  }

  async update(instanceId: string, updates: Record<string, unknown>): Promise<TemplateInstance | null> {
    const instance = this.instances.get(instanceId);
    if (!instance) return null;
    instance.data = { ...instance.data, ...updates };
    instance.updatedAt = new Date();
    return instance;
  }

  async activate(instanceId: string): Promise<TemplateInstance | null> {
    const instance = this.instances.get(instanceId);
    if (!instance) return null;
    instance.status = "active";
    instance.updatedAt = new Date();
    return instance;
  }

  async archive(instanceId: string): Promise<TemplateInstance | null> {
    const instance = this.instances.get(instanceId);
    if (!instance) return null;
    instance.status = "archived";
    instance.updatedAt = new Date();
    return instance;
  }

  async executeAction(): Promise<Record<string, unknown>> {
    return {
      success: false,
      error: "NOT_WIRED",
      message: "In-memory store cannot dispatch governed capabilities.",
    };
  }
}
