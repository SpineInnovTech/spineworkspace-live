/**
 * IntegrateWise Unified API Client
 * All backend communication goes through this layer.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://gateway.integratewise.ai/api";

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/* ─── Onboarding ─── */

export interface OnboardingStartPayload {
  email: string;
  name: string;
  picture?: string;
  oauthProvider: string;
  oauthSub: string;
}

export interface OnboardingStartResponse {
  userId: string;
  tenantId: string;
  onboardingToken: string;
  status: string;
}

export function onboardingStart(payload: OnboardingStartPayload) {
  return api<OnboardingStartResponse>("/onboarding/start", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function onboardingStep(step: number, payload: Record<string, unknown>, token: string) {
  return api<{ success: boolean; nextStep: number; committedFields: string[]; status: string; onboardingToken?: string }>(
    `/onboarding/step/${step}`,
    {
      method: "POST",
      body: JSON.stringify({ ...payload, onboardingToken: token }),
    }
  );
}

export function onboardingComplete(token: string) {
  return api<{ success: boolean; redirectUrl: string; dashboardUrl: string }>("/onboarding/complete", {
    method: "POST",
    body: JSON.stringify({ onboardingToken: token }),
  });
}

/* ─── Tenant Spine Config ─── */

export interface TenantSpineConfig {
  tenant_id: string;
  industry: string;
  department: string;
  sub_role: string;
  user_type: string;
  company_size: string;
  enabled_entities: string[];
  north_star_metric: string;
  schema_version: string;
  governance_posture: Record<string, unknown>;
  twin_greeting_id: string;
  onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
}

export function getTenantSpineConfig(jwt: string) {
  return api<{
    userId: string;
    email: string;
    name: string;
    tenantId: string;
    role: string;
    industry: string;
    department: string;
    subRole: string;
    companySize: string;
  }>("/auth/me", {
    headers: { Authorization: `Bearer ${jwt}` },
  });
}

/* ─── Entities ─── */

export interface Entity {
  id: string;
  type: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  category?: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
  owner?: string;
  source?: string;
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export function listEntities(params?: { type?: string; status?: string; limit?: number; offset?: number }) {
  const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
  return api<Entity[]>(`/entities${qs}`);
}

export function getEntity(id: string) {
  return api<Entity>(`/entities/${id}`);
}

export function createEntity(data: Partial<Entity>) {
  return api<Entity>("/entities", { method: "POST", body: JSON.stringify(data) });
}

/* ─── Metrics ─── */

export interface Metric {
  id: string;
  key: string;
  value: number;
  unit?: string;
  category: string;
  period?: string;
  created_at: string;
}

export function getKPIs(category?: string, period?: string) {
  const qs = new URLSearchParams();
  if (category) qs.set("category", category);
  if (period) qs.set("period", period);
  return api<Metric[]>(`/metrics/kpis?${qs.toString()}`);
}

export function getLatestMetrics(category?: string) {
  const qs = category ? `?category=${category}` : "";
  return api<Metric[]>(`/metrics/latest${qs}`);
}

