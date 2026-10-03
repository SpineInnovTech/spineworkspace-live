import { traceHeaders } from "./trace";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuth?: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 500,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: ApiRequestOptions = {},
  _source?: string
): Promise<T> {
  const { body, skipAuth: _skipAuth, headers, ...init } = options;
  const response = await fetch(path, {
    ...init,
    headers: {
      ...traceHeaders(init.method, headers),
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

  const text = await response.text();
  const payload = text ? safeJson(text) : {};
  if (!response.ok) {
    const record =
      typeof payload === "object" && payload ? (payload as Record<string, unknown>) : null;
    const message =
      (record && typeof record.message === "string" && record.message) ||
      (record && typeof record.error === "string" && record.error) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }
  return payload as T;
}

function safeJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export const connector = {
  register: (provider: string, flowType: string) =>
    apiFetch<{ success: boolean }>("/api/v1/connectors/register", {
      method: "POST",
      body: { provider, flowType },
    }),
};

export const admin = {
  contactSubmissions: (params: Record<string, unknown>) =>
    apiFetch<{ submissions: any[] }>("/api/v1/admin/contact-submissions", {
      method: "POST",
      body: params,
    }),
  supportTickets: (params: Record<string, unknown>) =>
    apiFetch<{ tickets: any[] }>("/api/v1/admin/support-tickets", {
      method: "POST",
      body: params,
    }),
  feedbackSubmissions: (params: Record<string, unknown>) =>
    apiFetch<{ feedback: any[] }>("/api/v1/admin/feedback-submissions", {
      method: "POST",
      body: params,
    }),
  updateSupportTicket: (ticketId: string, patch: Record<string, unknown>) =>
    apiFetch("/api/v1/admin/support-tickets/" + encodeURIComponent(ticketId), {
      method: "PATCH",
      body: patch,
    }),
};
