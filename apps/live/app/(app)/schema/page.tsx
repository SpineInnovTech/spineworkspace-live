'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

/**
 * Schema Discovery
 * Visualize and map data schemas from connected systems
 */

interface SchemaField {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'object' | 'array';
  description?: string;
  required: boolean;
  example?: string;
  mappedTo?: string;
}

interface SchemaObject {
  id: string;
  name: string;
  source: string;
  icon: string;
  fields: SchemaField[];
  recordCount?: number;
  lastSync?: Date;
  status: 'synced' | 'syncing' | 'error' | 'pending';
}

const DISCOVERED_SCHEMAS: SchemaObject[] = [
  {
    id: 'sfdc-account',
    name: 'Account',
    source: 'Salesforce',
    icon: '☁️',
    status: 'synced',
    recordCount: 1247,
    lastSync: new Date('2026-07-09T15:30:00'),
    fields: [
      {
        name: 'id',
        type: 'string',
        required: true,
        example: '001d000000IZ3EAAW',
        mappedTo: 'ent_account_001d000000IZ3EAAW',
      },
      {
        name: 'name',
        type: 'string',
        required: true,
        example: 'Acme Corporation',
        mappedTo: 'ent_account_name',
      },
      {
        name: 'industry',
        type: 'string',
        required: false,
        example: 'Technology',
        mappedTo: 'ent_account_industry',
      },
      {
        name: 'annual_revenue',
        type: 'number',
        required: false,
        example: '250000000',
        mappedTo: 'ent_account_arr',
      },
      {
        name: 'phone',
        type: 'string',
        required: false,
        example: '+1 555-123-4567',
        mappedTo: 'ent_account_phone',
      },
      {
        name: 'billing_city',
        type: 'string',
        required: false,
        example: 'San Francisco',
      },
      {
        name: 'created_date',
        type: 'date',
        required: true,
        example: '2023-01-15T10:30:00Z',
      },
      {
        name: 'last_modified_date',
        type: 'date',
        required: true,
        example: '2026-07-09T15:22:00Z',
      },
    ],
  },
  {
    id: 'sfdc-opp',
    name: 'Opportunity',
    source: 'Salesforce',
    icon: '☁️',
    status: 'synced',
    recordCount: 3421,
    lastSync: new Date('2026-07-09T15:28:00'),
    fields: [
      {
        name: 'id',
        type: 'string',
        required: true,
        example: '006d000000IZ3EAAW',
      },
      {
        name: 'name',
        type: 'string',
        required: true,
        example: 'Acme Corp - Expansion',
      },
      {
        name: 'account_id',
        type: 'string',
        required: true,
        example: '001d000000IZ3EAAW',
      },
      {
        name: 'stage',
        type: 'string',
        required: true,
        example: 'Proposal',
      },
      {
        name: 'amount',
        type: 'number',
        required: false,
        example: '500000',
      },
      {
        name: 'expected_revenue',
        type: 'number',
        required: false,
        example: '500000',
      },
      {
        name: 'close_date',
        type: 'date',
        required: true,
        example: '2026-08-31',
      },
      {
        name: 'probability',
        type: 'number',
        required: false,
        example: '75',
      },
    ],
  },
  {
    id: 'sfdc-contact',
    name: 'Contact',
    source: 'Salesforce',
    icon: '☁️',
    status: 'synced',
    recordCount: 8934,
    lastSync: new Date('2026-07-09T15:25:00'),
    fields: [
      {
        name: 'id',
        type: 'string',
        required: true,
        example: '003d000000IBFmaAAW',
      },
      {
        name: 'first_name',
        type: 'string',
        required: false,
        example: 'Jane',
      },
      {
        name: 'last_name',
        type: 'string',
        required: true,
        example: 'Smith',
      },
      {
        name: 'email',
        type: 'string',
        required: false,
        example: 'jane.smith@acmecorp.com',
      },
      {
        name: 'phone',
        type: 'string',
        required: false,
        example: '+1 555-987-6543',
      },
      {
        name: 'title',
        type: 'string',
        required: false,
        example: 'VP of Sales',
      },
      {
        name: 'account_id',
        type: 'string',
        required: true,
        example: '001d000000IZ3EAAW',
      },
    ],
  },
];

export default function SchemaDiscoveryPage() {
  const [selectedSchema, setSelectedSchema] = useState<string | null>(DISCOVERED_SCHEMAS[0]?.id);
  const [searchTerm, setSearchTerm] = useState('');

  const selected = DISCOVERED_SCHEMAS.find((s) => s.id === selectedSchema);

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      string: 'bg-blue-100 text-blue-800',
      number: 'bg-green-100 text-green-800',
      boolean: 'bg-purple-100 text-purple-800',
      date: 'bg-orange-100 text-orange-800',
      object: 'bg-pink-100 text-pink-800',
      array: 'bg-indigo-100 text-indigo-800',
    };
    return colors[type] || colors['string'];
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      synced: 'bg-green-100 text-green-800',
      syncing: 'bg-blue-100 text-blue-800',
      error: 'bg-red-100 text-red-800',
      pending: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || colors['pending'];
  };

  const filteredFields = selected?.fields.filter(
    (field) =>
      field.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      field.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Schema Discovery</h1>
        <p className="text-muted-foreground">
          Explore data schemas from your connected systems. View field mappings and data lineage.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Schema List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Data Objects</CardTitle>
              <CardDescription className="text-sm">{DISCOVERED_SCHEMAS.length} discovered</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {DISCOVERED_SCHEMAS.map((schema) => (
                <button
                  key={schema.id}
                  onClick={() => setSelectedSchema(schema.id)}
                  className={`w-full text-left p-3 rounded border transition-colors ${
                    selectedSchema === schema.id
                      ? 'bg-brand/10 border-brand text-foreground'
                      : 'bg-background-subtle border-border hover:bg-background-elevated'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-xl">{schema.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{schema.name}</p>
                      <p className="text-xs text-muted-foreground">{schema.source}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {schema.recordCount?.toLocaleString()} records
                      </p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Badge className={`${getStatusColor(schema.status)} text-xs`}>
                      {schema.status}
                    </Badge>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Schema Details */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="space-y-4">
              {/* Schema Header */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <span className="text-4xl">{selected.icon}</span>
                      <div>
                        <CardTitle>{selected.name}</CardTitle>
                        <CardDescription>{selected.source}</CardDescription>
                      </div>
                    </div>
                    <Badge className={getStatusColor(selected.status)}>
                      {selected.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-3 border-t border-border">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Fields</p>
                      <p className="text-2xl font-bold text-foreground">{selected.fields.length}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Records</p>
                      <p className="text-2xl font-bold text-foreground">
                        {selected.recordCount?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Last Sync</p>
                      <p className="text-sm font-bold text-foreground">
                        {selected.lastSync?.toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Fields Table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Fields</CardTitle>
                  <Input
                    placeholder="Search fields..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mt-2"
                  />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {filteredFields?.map((field) => (
                      <div
                        key={field.name}
                        className="p-3 bg-background-subtle rounded border border-border hover:border-brand/50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <code className="font-semibold text-foreground">{field.name}</code>
                            {field.required && (
                              <Badge variant="outline" className="text-xs">
                                required
                              </Badge>
                            )}
                          </div>
                          <Badge className={`${getTypeColor(field.type)} text-xs`}>{field.type}</Badge>
                        </div>

                        {field.description && (
                          <p className="text-sm text-muted-foreground mb-2">{field.description}</p>
                        )}

                        {field.example && (
                          <div className="text-xs mb-2">
                            <p className="font-semibold text-muted-foreground">Example:</p>
                            <code className="block bg-background p-2 rounded border border-border text-foreground mt-1">
                              {field.example}
                            </code>
                          </div>
                        )}

                        {field.mappedTo && (
                          <div className="pt-2 border-t border-border">
                            <p className="text-xs font-semibold text-muted-foreground">Mapped to Spine:</p>
                            <code className="text-xs text-brand font-semibold">{field.mappedTo}</code>
                          </div>
                        )}
                      </div>
                    ))}
                    {filteredFields?.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No fields match your search
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <p className="text-muted-foreground">Select a schema to view its fields</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Info Card */}
      <Card className="border-l-4 border-l-brand bg-brand/5">
        <CardHeader>
          <CardTitle>About Schema Discovery</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            Schema Discovery automatically maps data from your source systems into IntegrateWise's operational spine.
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Automatic field detection and type inference</li>
            <li>Field mapping to canonical entity model</li>
            <li>Conflict resolution using confidence scoring</li>
            <li>Data quality monitoring and alerts</li>
            <li>Historical lineage tracking for audit</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
