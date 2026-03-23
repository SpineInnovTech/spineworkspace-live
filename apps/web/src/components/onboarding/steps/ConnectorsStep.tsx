/**
 * Step 4: Connect Data Sources
 * 
 * User selects connectors organized by Flow type (A/B/C).
 * Shows structured data, unstructured data, and AI chats.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Database, FileText, MessageSquare, Check, Loader2 } from 'lucide-react';

export interface ConnectorSelection {
  provider: string;
  flowType: 'A' | 'B' | 'C';
}

interface ConnectorsStepProps {
  onComplete: (data: { connectors: ConnectorSelection[] }) => void;
  onBack: () => void;
}

interface Connector {
  id: string;
  name: string;
  icon?: string;
  popular?: boolean;
}

interface ConnectorCategory {
  id: string;
  label: string;
  flowType: 'A' | 'B' | 'C';
  flowLabel: string;
  flowColor: string;
  bgColor: string;
  icon: React.ComponentType<{ className?: string }>;
  connectors: Connector[];
}

export const CONNECTOR_CATEGORIES: ConnectorCategory[] = [
  {
    id: 'structured',
    label: 'Structured Data',
    flowType: 'A',
    flowLabel: 'Flow A',
    flowColor: 'text-blue-600',
    bgColor: 'bg-blue-50',
    icon: Database,
    connectors: [
      { id: 'hubspot', name: 'HubSpot', popular: true },
      { id: 'salesforce', name: 'Salesforce' },
      { id: 'jira', name: 'Jira' },
      { id: 'airtable', name: 'Airtable' },
      { id: 'postgresql', name: 'PostgreSQL' },
      { id: 'mysql', name: 'MySQL' },
    ],
  },
  {
    id: 'unstructured',
    label: 'Unstructured Data',
    flowType: 'B',
    flowLabel: 'Flow B',
    flowColor: 'text-purple-600',
    bgColor: 'bg-purple-50',
    icon: FileText,
    connectors: [
      { id: 'notion', name: 'Notion' },
      { id: 'google-drive', name: 'Google Drive', popular: true },
      { id: 'confluence', name: 'Confluence' },
      { id: 'gmail', name: 'Gmail' },
      { id: 'slack', name: 'Slack' },
      { id: 'sharepoint', name: 'SharePoint' },
    ],
  },
  {
    id: 'ai',
    label: 'AI Chats',
    flowType: 'C',
    flowLabel: 'Flow C',
    flowColor: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    icon: MessageSquare,
    connectors: [
      { id: 'chatgpt', name: 'ChatGPT' },
      { id: 'claude', name: 'Claude' },
      { id: 'gemini', name: 'Gemini' },
    ],
  },
];

export function ConnectorsStep({ onComplete, onBack }: ConnectorsStepProps) {
  const [selectedConnectors, setSelectedConnectors] = useState<Map<string, 'A' | 'B' | 'C'>>(new Map());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleConnector = (connectorId: string, flowType: 'A' | 'B' | 'C') => {
    const newSelected = new Map(selectedConnectors);
    if (newSelected.has(connectorId)) {
      newSelected.delete(connectorId);
    } else {
      newSelected.set(connectorId, flowType);
    }
    setSelectedConnectors(newSelected);
  };

  const handleLaunch = async () => {
    setIsSubmitting(true);
    const connectors: ConnectorSelection[] = Array.from(selectedConnectors.entries()).map(
      ([provider, flowType]) => ({ provider, flowType })
    );
    onComplete({ connectors });
    setIsSubmitting(false);
  };

  const handleSkip = () => {
    onComplete({ connectors: [] });
  };

  const selectedCount = selectedConnectors.size;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#2A3442] mb-2">
          Connect your data sources
        </h2>
        <p className="text-[#7A8595]">
          Select tools to integrate (you can add more later)
        </p>
      </div>

      {/* Connector Categories */}
      <div className="space-y-6 mb-6">
        {CONNECTOR_CATEGORIES.map((category) => {
          const Icon = category.icon;
          
          return (
            <div key={category.id}>
              {/* Category Header */}
              <div className="flex items-center gap-2 mb-3">
                <Icon className={`w-4 h-4 ${category.flowColor}`} />
                <span className="font-medium text-[#2A3442]">{category.label}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${category.bgColor} ${category.flowColor}`}>
                  {category.flowLabel}
                </span>
              </div>
              
              {/* Connectors Grid */}
              <div className="grid grid-cols-3 gap-3">
                {category.connectors.map((connector) => {
                  const isSelected = selectedConnectors.has(connector.id);
                  
                  return (
                    <motion.button
                      key={connector.id}
                      onClick={() => toggleConnector(connector.id, category.flowType)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`relative flex items-center justify-center gap-2 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                        isSelected
                          ? 'border-[#5A7AA0] bg-blue-50 text-[#5A7AA0]'
                          : connector.popular
                          ? 'border-[#5A7AA0] bg-white text-[#2A3442]'
                          : 'border-[#E1E5EB] bg-white text-[#2A3442] hover:border-[#C5CCD6]'
                      }`}
                    >
                      {connector.popular && !isSelected && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-blue-600" />
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-4 h-4" />
                      )}
                      {connector.name}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Count Banner */}
      {selectedCount > 0 && (
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg mb-6">
          <div className="w-2 h-2 bg-blue-500 rounded-full" />
          <p className="text-sm text-blue-800">
            <strong>{selectedCount} connector{selectedCount !== 1 ? 's' : ''} selected</strong> — OAuth authentication and initial sync will begin after setup
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-[#E1E5EB] text-[#5A6575] font-medium rounded-lg hover:border-[#C5CCD6] transition-colors"
        >
          Back
        </button>
        
        <button
          onClick={handleLaunch}
          disabled={isSubmitting}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#5A7AA0] text-white font-medium rounded-lg hover:bg-[#4A6A8A] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Launching...
            </>
          ) : (
            <>
              Launch Workspace
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Skip */}
      <div className="text-center mt-4">
        <button
          onClick={handleSkip}
          className="text-sm text-[#7A8595] hover:text-[#5A7AA0] transition-colors"
        >
          Skip — I'll connect tools later
        </button>
      </div>
    </div>
  );
}

export default ConnectorsStep;
