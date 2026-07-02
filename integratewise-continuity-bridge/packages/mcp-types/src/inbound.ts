import { MemoryScope } from '@integratewise/twin-types';

export interface McpSession {
  id: string;
  tenantId: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
}

export interface McpInvokeRequest {
  method: string;
  params: {
    name: string;
    arguments: Record<string, any>;
  };
}
