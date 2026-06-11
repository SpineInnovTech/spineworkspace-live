import type { Env } from "../types";

export async function spineHealth(env: Env): Promise<{ ok: boolean; status: number }> {
  if (!env.PIPELINE) {
    return { ok: false, status: 0 };
  }

  try {
    const res = await env.PIPELINE.fetch("http://internal/health");
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 500 };
  }
}

export async function spineReadMemory(env: Env, tenantId: string, limit = 10): Promise<unknown> {
  if (!env.PIPELINE) {
    return { error: "PIPELINE_BINDING_MISSING", items: [] };
  }

  try {
    const res = await env.PIPELINE.fetch(`http://internal/api/v1/memory?limit=${limit}`, {
      headers: {
        "x-tenant-id": tenantId,
      },
    });

    if (!res.ok) {
      return { error: res.status, text: await res.text() };
    }
    return await res.json();
  } catch (error: any) {
    console.error("[Spine Client] Read memory failed:", error.message);
    return { error: "SPINE_FETCH_ERROR", message: error.message };
  }
}
