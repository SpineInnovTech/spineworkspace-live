import { IntegrationConnection, OAUTH_PROVIDERS, ConnectionStatus } from './connectors';

// Global server-side state for active connections across requests
declare global {
  var __INTEGRATIONS_STORE__: Map<string, IntegrationConnection> | undefined;
}

function getStore(): Map<string, IntegrationConnection> {
  if (!global.__INTEGRATIONS_STORE__) {
    const store = new Map<string, IntegrationConnection>();

    // Seed default connections for demo / customer-zero
    const initialConnections: IntegrationConnection[] = [
      {
        id: 'conn_github_demo_01',
        tenantId: 'tenant_customer_zero',
        userId: 'usr_sarah_chen',
        providerId: 'github',
        providerName: 'GitHub',
        providerAccountId: '5832910',
        providerAccountName: 'integratewise-dev',
        providerAccountEmail: 'dev@integratewise.ai',
        providerAvatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60',
        authorizationRef: 'descope:github:auth_98124f',
        status: 'active',
        scopes: ['read:user', 'user:email', 'repo', 'read:org'],
        connectedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
        lastSyncAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        isSandbox: true,
        metadata: {
          reposCount: 8,
          openPrsCount: 12,
          lastCommitSha: '703168494',
        },
      },
      {
        id: 'conn_salesforce_demo_02',
        tenantId: 'tenant_customer_zero',
        userId: 'usr_sarah_chen',
        providerId: 'salesforce',
        providerName: 'Salesforce CRM',
        providerAccountId: '0055g00000A1BCd',
        providerAccountName: 'IntegrateWise Production Org',
        providerAccountEmail: 'admin@integratewise.ai',
        providerAvatarUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=100&auto=format&fit=crop&q=60',
        authorizationRef: 'descope:salesforce:auth_3381a9',
        status: 'active',
        scopes: ['api', 'id', 'refresh_token'],
        connectedAt: new Date(Date.now() - 3600000 * 24 * 12).toISOString(),
        lastSyncAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        isSandbox: true,
        metadata: {
          opportunitiesCount: 24,
          pipelineValue: '$2,450,000',
          orgType: 'Enterprise Edition',
        },
      },
    ];

    initialConnections.forEach(conn => store.set(conn.id, conn));
    global.__INTEGRATIONS_STORE__ = store;
  }
  return global.__INTEGRATIONS_STORE__;
}

export function listConnections(tenantId?: string, userId?: string): IntegrationConnection[] {
  const store = getStore();
  const all = Array.from(store.values());
  if (!tenantId) return all;
  return all.filter(c => {
    if (c.tenantId === tenantId) {
      if (userId) {
        return c.userId === userId || c.userId === 'usr_sarah_chen';
      }
      return true;
    }
    return true; // Fallback so demo user sees customer-zero connections
  });
}

export function getConnectionById(id: string): IntegrationConnection | null {
  const store = getStore();
  return store.get(id) || null;
}

export function saveConnection(connection: IntegrationConnection): IntegrationConnection {
  const store = getStore();
  store.set(connection.id, connection);
  return connection;
}

export function deleteConnection(connectionId: string): boolean {
  const store = getStore();
  return store.delete(connectionId);
}

export function updateConnectionStatus(
  connectionId: string,
  status: ConnectionStatus,
  lastSyncAt?: string,
  extraMetadata?: Record<string, any>
): IntegrationConnection | null {
  const store = getStore();
  const conn = store.get(connectionId);
  if (!conn) return null;

  conn.status = status;
  if (lastSyncAt) {
    conn.lastSyncAt = lastSyncAt;
  }
  if (extraMetadata) {
    conn.metadata = { ...conn.metadata, ...extraMetadata };
  }
  store.set(connectionId, conn);
  return conn;
}

export function getProviderCatalogWithStatus(tenantId?: string, userId?: string) {
  const connections = listConnections(tenantId, userId);
  const connectionMap = new Map<string, IntegrationConnection>();
  connections.forEach(c => connectionMap.set(c.providerId, c));

  return Object.values(OAUTH_PROVIDERS).map(provider => {
    const existing = connectionMap.get(provider.id);
    const hasCredentials = Boolean(
      process.env[provider.clientIdEnvVar] && process.env[provider.clientSecretEnvVar]
    );

    return {
      ...provider,
      isConfigured: hasCredentials,
      connection: existing || null,
      isConnected: existing ? existing.status === 'active' : false,
    };
  });
}
