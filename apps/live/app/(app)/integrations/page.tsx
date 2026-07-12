'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * Integration Manager
 * Discover, configure, and manage data connectors
 */

interface Integration {
  id: string;
  name: string;
  description: string;
  category: 'crm' | 'erp' | 'accounting' | 'marketing' | 'support' | 'hr';
  icon: string;
  status: 'connected' | 'disconnected' | 'configuring';
  lastSync?: Date;
  syncStatus?: 'idle' | 'syncing' | 'error';
  dataPoints?: number;
  fields?: string[];
  config?: Record<string, any>;
}

const AVAILABLE_INTEGRATIONS: Integration[] = [
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Connect your Salesforce CRM to sync accounts, opportunities, and contacts',
    category: 'crm',
    icon: '☁️',
    status: 'disconnected',
    fields: ['Accounts', 'Opportunities', 'Contacts', 'Activities'],
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    description: 'Sync CRM data, deals, and customer interactions from HubSpot',
    category: 'crm',
    icon: '🟠',
    status: 'disconnected',
    fields: ['Companies', 'Deals', 'Contacts', 'Activities'],
  },
  {
    id: 'sap',
    name: 'SAP',
    description: 'Connect SAP for order management and financial data',
    category: 'erp',
    icon: '🔷',
    status: 'disconnected',
    fields: ['Orders', 'Invoices', 'Materials', 'Finance'],
  },
  {
    id: 'netsuite',
    name: 'NetSuite',
    description: 'Integrate NetSuite for ERP and financial management',
    category: 'erp',
    icon: '📊',
    status: 'disconnected',
    fields: ['Accounts', 'Transactions', 'Inventory', 'Payables'],
  },
  {
    id: 'quickbooks',
    name: 'QuickBooks',
    description: 'Connect to QuickBooks for accounting and financial data',
    category: 'accounting',
    icon: '📈',
    status: 'disconnected',
    fields: ['Customers', 'Invoices', 'Transactions', 'Reports'],
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Get notified of important events and capabilities in Slack',
    category: 'support',
    icon: '💬',
    status: 'disconnected',
    fields: ['Notifications', 'Alerts', 'Approvals'],
  },
];

const CONNECTED_INTEGRATIONS: Integration[] = [
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Connected CRM',
    category: 'crm',
    icon: '☁️',
    status: 'connected',
    lastSync: new Date('2026-07-09T15:30:00'),
    syncStatus: 'idle',
    dataPoints: 2847,
    fields: ['Accounts', 'Opportunities', 'Contacts', 'Activities'],
    config: {
      org_id: 'org_00d58XXXX',
      sandbox: false,
      auto_sync: true,
      sync_frequency: 'hourly',
    },
  },
];

export default function IntegrationsPage() {
  const [activeTab, setActiveTab] = useState('available');
  const [configuring, setConfiguring] = useState<string | null>(null);
  const [connected, setConnected] = useState<Integration[]>(CONNECTED_INTEGRATIONS);

  const handleConnect = (integration: Integration) => {
    setConfiguring(integration.id);
    // Simulate connection flow
    setTimeout(() => {
      setConnected([
        ...connected,
        {
          ...integration,
          status: 'connected',
          lastSync: new Date(),
          syncStatus: 'idle',
          dataPoints: Math.floor(Math.random() * 5000),
        },
      ]);
      setConfiguring(null);
    }, 2000);
  };

  const handleDisconnect = (integrationId: string) => {
    setConnected(connected.filter((i) => i.id !== integrationId));
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      crm: 'bg-blue-100 text-blue-800',
      erp: 'bg-purple-100 text-purple-800',
      accounting: 'bg-green-100 text-green-800',
      marketing: 'bg-pink-100 text-pink-800',
      support: 'bg-orange-100 text-orange-800',
      hr: 'bg-indigo-100 text-indigo-800',
    };
    return colors[category] || colors['crm'];
  };

  const getSyncStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      idle: 'text-gray-600',
      syncing: 'text-blue-600',
      error: 'text-red-600',
    };
    return colors[status] || colors['idle'];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Integrations</h1>
        <p className="text-muted-foreground">
          Connect your business systems to IntegrateWise. Automatically sync data across your entire organization.
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="connected">Connected ({connected.length})</TabsTrigger>
          <TabsTrigger value="available">Available ({AVAILABLE_INTEGRATIONS.length})</TabsTrigger>
          <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
        </TabsList>

        {/* Connected Tab */}
        <TabsContent value="connected" className="space-y-4">
          {connected.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <p className="text-muted-foreground mb-4">No integrations connected yet</p>
                <Button
                  onClick={() => setActiveTab('available')}
                  className="bg-brand hover:bg-brand-dark"
                >
                  Explore Available Integrations
                </Button>
              </CardContent>
            </Card>
          ) : (
            connected.map((integration) => (
              <Card key={integration.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <span className="text-3xl">{integration.icon}</span>
                      <div>
                        <CardTitle>{integration.name}</CardTitle>
                        <CardDescription>{integration.description}</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Connected</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Sync Status */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Sync Status</p>
                      <p className={`text-lg font-bold ${getSyncStatusColor(integration.syncStatus || 'idle')}`}>
                        {(integration.syncStatus || 'idle').charAt(0).toUpperCase() +
                          (integration.syncStatus || 'idle').slice(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Data Points Synced</p>
                      <p className="text-lg font-bold text-foreground">{integration.dataPoints?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Last Sync</p>
                      <p className="text-lg font-bold text-foreground">
                        {integration.lastSync?.toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Configuration */}
                  {integration.config && (
                    <div className="bg-background-subtle p-3 rounded border border-border">
                      <p className="text-sm font-semibold text-muted-foreground mb-2">Configuration</p>
                      <div className="space-y-1 text-sm">
                        {Object.entries(integration.config).map(([key, value]) => (
                          <p key={key} className="text-foreground">
                            <span className="font-medium">{key}:</span> {String(value)}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Fields */}
                  {integration.fields && (
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-2">Synced Objects</p>
                      <div className="flex flex-wrap gap-2">
                        {integration.fields.map((field) => (
                          <Badge key={field} variant="outline">
                            {field}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm">
                      Reconfigure
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDisconnect(integration.id)}
                    >
                      Disconnect
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Available Tab */}
        <TabsContent value="available" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            {AVAILABLE_INTEGRATIONS.map((integration) => (
              <Card key={integration.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <span className="text-3xl">{integration.icon}</span>
                      <div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <CardDescription className="line-clamp-2">{integration.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Badge className={getCategoryColor(integration.category)}>
                      {integration.category.charAt(0).toUpperCase() + integration.category.slice(1)}
                    </Badge>
                  </div>

                  {integration.fields && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Available Data</p>
                      <div className="flex flex-wrap gap-1">
                        {integration.fields.slice(0, 3).map((field) => (
                          <Badge key={field} variant="secondary" className="text-xs">
                            {field}
                          </Badge>
                        ))}
                        {integration.fields.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{integration.fields.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={() => handleConnect(integration)}
                    disabled={configuring === integration.id}
                    className="w-full bg-brand hover:bg-brand-dark"
                    size="sm"
                  >
                    {configuring === integration.id ? 'Connecting...' : 'Connect'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Marketplace Tab */}
        <TabsContent value="marketplace">
          <Card>
            <CardHeader>
              <CardTitle>IntegrateWise Marketplace</CardTitle>
              <CardDescription>Discover pre-built connectors and extensions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
                {[
                  {
                    name: 'Advanced ETL',
                    description: 'Build complex data transformations',
                    provider: 'Community',
                  },
                  {
                    name: 'AI Recommendations',
                    description: 'Machine learning-powered insights',
                    provider: 'IntegrateWise',
                  },
                  {
                    name: 'Custom Connector SDK',
                    description: 'Build your own connectors',
                    provider: 'Developer Tools',
                  },
                ].map((item) => (
                  <Card key={item.name} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{item.name}</CardTitle>
                      <CardDescription className="text-sm">{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{item.provider}</Badge>
                        <Button variant="outline" size="sm">
                          Learn More
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Info Card */}
      <Card className="border-l-4 border-l-brand bg-brand/5">
        <CardHeader>
          <CardTitle>About Integrations</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            Integrations automatically sync data from your business systems into IntegrateWise's operational spine.
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Real-time data syncing with bi-directional updates</li>
            <li>Conflict resolution using confidence scoring</li>
            <li>Automatic data enrichment and transformation</li>
            <li>Audit trails for all sync operations</li>
            <li>Role-based access control for sensitive data</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
