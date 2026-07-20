/**
 * Entity Detail View Component
 * Displays composite fields and proactive capabilities for any business entity
 * Enables inline capability execution
 */

import React, { useState, useEffect } from "react";
import type {
  CompositeField,
  ProactiveCapability,
  EntityDetail as EntityDetailData,
} from "@integratewise/core/workspace-context/types";
import { CompositeFieldView } from "./composite-field-view";
import { ProactiveCapabilitiesSidebar } from "../proactive-capabilities/proactive-capabilities-sidebar";
import { InlineCapabilityExecutor } from "../inline-executor/inline-capability-executor";
import { GovernanceGate } from "../core/rbac/PermissionGate";
import { useSpineSchema } from "@/contexts/spine-schema-context";
import { useSchemaGovernance } from "@/hooks/use-schema-governance";
import { isSignalTypeAvailable } from "@/lib/schema-client";

interface EntityDetailProps {
  entityId: string;
  entityType: string;
  onCapabilityExecuted?: (capabilityId: string) => void;
}

/**
 * Main Entity Detail component
 * Shows everything about an entity: fields, relationships, proactive capabilities
 */
export const EntityDetail: React.FC<EntityDetailProps> = ({
  entityId,
  entityType,
  onCapabilityExecuted,
}) => {
  const { schema } = useSpineSchema();
  const gov = useSchemaGovernance();
  const [entity, setEntity] = useState<EntityDetailData | null>(null);
  const [proactiveCapabilities, setProactiveCapabilities] = useState<ProactiveCapability[]>([]);
  const [selectedCapability, setSelectedCapability] = useState<ProactiveCapability | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load entity data and proactive capabilities
   */
  useEffect(() => {
    const loadEntity = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // In production, fetch from /spine/entities/{entityId}
        const mockEntity: EntityDetailData = {
          entity_id: entityId,
          entity_type: entityType,
          display_name: `${entityType.charAt(0).toUpperCase() + entityType.slice(1)} #${entityId.slice(0, 8)}`,
          composite_fields: [
            {
              field_id: "email",
              field_name: "email",
              display_label: "Email Address",
              values: [
                {
                  source: "salesforce",
                  source_type: "connector",
                  value: "acme@example.com",
                  confidence: 98,
                  last_updated: new Date().toISOString(),
                  data_type: "string",
                },
              ],
              primary_source: "salesforce",
            },
            {
              field_id: "website_visitors",
              field_name: "website_visitors",
              display_label: "Monthly Visitors",
              values: [
                {
                  source: "google_analytics",
                  source_type: "connector",
                  value: 4221,
                  confidence: 95,
                  last_updated: new Date().toISOString(),
                  data_type: "number",
                },
              ],
            },
            {
              field_id: "blog_posts",
              field_name: "blog_posts",
              display_label: "Blog Posts",
              values: [
                {
                  source: "contentful",
                  source_type: "connector",
                  value: ["Scaling React", "Enterprise SaaS", "AI Integration"],
                  confidence: 92,
                  last_updated: new Date().toISOString(),
                  data_type: "array",
                },
              ],
            },
          ],
          relationships: [
            {
              relationship_type: "has_primary_contact",
              related_entity_id: "contact_123",
              related_display_name: "John Doe",
            },
          ],
          timeline_preview: [
            {
              event_id: "evt_001",
              event_type: "EntityCreated",
              timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
              description: "Account created",
            },
            {
              event_id: "evt_002",
              event_type: "EntityUpdated",
              timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
              description: "Email updated",
            },
          ],
        };

        setEntity(mockEntity);

        // In production, fetch from capability context manager
        const mockCapabilities: ProactiveCapability[] = [
          {
            capability_id: "send_email",
            name: "Send Email",
            description: "Send an email to this contact",
            relevance_score: 92,
            relevance_reason: "Most common action for leads",
            quick_actions: true,
            execution_time_estimate: 1500,
            requires_approval: false,
          },
          {
            capability_id: "mark_as_active",
            name: "Mark as Active",
            description: "Change status from prospect to active",
            relevance_score: 85,
            relevance_reason: "Matches your workflow",
            quick_actions: true,
            execution_time_estimate: 800,
            requires_approval: false,
          },
          {
            capability_id: "create_task",
            name: "Create Follow-up Task",
            description: "Schedule a follow-up with this contact",
            relevance_score: 78,
            relevance_reason: "You create tasks 3x/week",
            quick_actions: true,
            execution_time_estimate: 2000,
            requires_approval: false,
          },
        ];

        setProactiveCapabilities(mockCapabilities);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load entity");
        console.error("[v0] Entity load error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadEntity();
  }, [entityId, entityType]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500 mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading entity details...</p>
        </div>
      </div>
    );
  }

  if (error || !entity) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-sm text-red-800">{error || "Entity not found"}</p>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-6 p-6 bg-gray-50">
      {/* Main Content */}
      <div className="flex-1">
        {/* Entity Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{entity.display_name}</h1>
          <p className="text-sm text-gray-600 mt-1">
            {entity.entity_type} • {entity.entity_id}
          </p>
        </div>

        {/* Composite Fields Section with Governance */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Overview</h2>
          <div className="space-y-4">
            {entity.composite_fields.map((field) => {
              // Check if field is restricted by governance
              const fieldCategory = (field as any).category || (field as any).memory_category;
              const isSensitive = gov.requiresApprovalCategories.includes(fieldCategory);
              
              if (isSensitive && gov.isConservativeIndustry) {
                // Wrap sensitive field in governance gate
                return (
                  <GovernanceGate
                    key={field.field_id}
                    memoryCategory={fieldCategory || field.field_name}
                  >
                    <CompositeFieldView field={field} />
                  </GovernanceGate>
                );
              }
              
              // Non-sensitive field - always show
              return <CompositeFieldView key={field.field_id} field={field} />;
            })}
          </div>
        </div>

        {/* Relationships Section */}
        {entity.relationships && entity.relationships.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Relationships</h2>
            <div className="space-y-2">
              {entity.relationships.map((rel) => (
                <div
                  key={rel.related_entity_id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{rel.related_display_name}</p>
                    <p className="text-xs text-gray-600">{rel.relationship_type}</p>
                  </div>
                  <button className="text-sm text-blue-600 hover:text-blue-700">View</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline Section */}
        {entity.timeline_preview && entity.timeline_preview.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity</h2>
            <div className="space-y-3">
              {entity.timeline_preview.map((event) => (
                <div
                  key={event.event_id}
                  className="flex gap-3 pb-3 border-b border-gray-200 last:border-b-0"
                >
                  <div className="text-xs text-gray-600 min-w-fit pt-1">
                    {new Date(event.timestamp).toLocaleDateString()}
                  </div>
                  <div>
                    <p className="text-sm text-gray-900">{event.description}</p>
                    <p className="text-xs text-gray-500">{event.event_type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar: Proactive Capabilities */}
      {/* Adaptive Workbench: Filter capabilities based on schema signal types */}
      <div className="w-72">
        <ProactiveCapabilitiesSidebar
          capabilities={proactiveCapabilities.filter((cap) => {
            // If schema available, check if capability's signal type is allowed
            if (!schema) return true;
            const signalType = (cap as any).signal_type || (cap as any).signalType;
            if (!signalType) return true; // No signal type → always show
            return isSignalTypeAvailable(schema, signalType);
          })}
          onSelectCapability={(cap) => setSelectedCapability(cap)}
        />
      </div>

      {/* Inline Executor Modal */}
      {selectedCapability && (
        <InlineCapabilityExecutor
          capability={selectedCapability}
          entityId={entityId}
          entityType={entityType}
          onExecuted={() => {
            setSelectedCapability(null);
            onCapabilityExecuted?.(selectedCapability.capability_id);
          }}
          onClose={() => setSelectedCapability(null)}
        />
      )}
    </div>
  );
};
