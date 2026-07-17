"use client";

import { createClient, createMiddleware } from "openapi-fetch";
import type { paths } from "./api-client";

const apiMiddleware = createMiddleware({
  baseUrl: "/api",
});

export const apiFetch = createClient<paths>({ middleware: [apiMiddleware"] });

let accessToken = "";
let tenantId = "";
let userId: string | null = null;
let viewContext = "";

export const initApiClient = ({
  getAccessToken,
  getTenantId,
  getUserId,
  getViewContext,
}: {
  getAccessToken: () => string;
  getTenantId: () => string;
  getUserId: () => string | null;
  getViewContext: () => string;
}) => {
  accessToken = getAccessToken();
  tenantId = getTenantId();
  userId = getUserId();
  viewContext = getViewContext();
};

export const connector = {
  nangoSession: async (connectorId: string) => {
    const response = await fetch("/api/v1/workspace/connectors/nango-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connector_id: connectorId }),
    });
    if (!response.ok) {
      throw new Error(`Failed to create Nango session: ${response.statusText}`);
    }
    return response.json();
  },
  nangoDisconnect: async (connectorId: string) => {
    const response = await fetch(`/api/v1/workspace/connectors/${connectorId}/disconnect`, {
      method: "POST",
    });
    if (!response.ok) {
      throw new Error(`Failed to disconnect: ${response.statusText}`);
    }
    return response.json();
  },
};

export const getStreamUrl = () => "/api/stream";

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

const stubNamespace = (name: string) => ({
  name,
  async list() {
    return [];
  },
});

export const cognitive = stubNamespace("cognitive");
export const knowledge = stubNamespace("knowledge");
export const intelligence = stubNamespace("intelligence");
export const workspace = stubNamespace("workspace");
export const pipeline = stubNamespace("pipeline");
export const accelerator = stubNamespace("accelerator");
export const agentColony = stubNamespace("agentColony");
export const brainstorm = stubNamespace("brainstorm");
export const billing = stubNamespace("billing");
export const admin = stubNamespace("admin");
export const flowB = stubNamespace("flowB");
export const support = stubNamespace("support");
export const apiStream = stubNamespace("apiStream");
