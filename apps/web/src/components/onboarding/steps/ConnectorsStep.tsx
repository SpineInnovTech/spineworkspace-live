/**
 * Step 4: Connect Data Sources
 * 
 * User selects connectors organized by Flow type (A/B).
 * NOTE: Flow C connectors (AI chats) are excluded from onboarding
 * and can only be added after login from within the workspace.
 * Flow type is determined by the classifier function.
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Database, FileText, Check, Loader2 } from 'lucide-react';
import { classifyConnector } from '@integratewise/types';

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

// Onboarding connectors - Flow A and B only
// Flow C connectors (AI chats) are excluded and available post-login
const ONBOARDING_CONNECTORS: Array<{ id: string; name: string; popular?: boolean }> = [
  // Structured/CRM (Flow A)
  { id: 'salesforce', name: 'Salesforce' },
  { id: 'hubspot', name: 'HubSpot', popular: true },
  { id: 'zoho-crm', name: 'Zoho CRM' },
  { id: 'zendesk', name: 'Zendesk' },
  { id: 'freshdesk', name: 'Freshdesk' },
  { id: 'stripe', name: 'Stripe' },
  { id: 'tableau', name: 'Tableau' },
  // Communication/Productivity (Flow B)
  { id: 'gmail', name: 'Gmail' },
  { id: 'outlook', name: 'Outlook' },
  { id: 'slack', name: 'Slack', popular: true },
  { id: 'microsoft-teams', name: 'Microsoft Teams' },
  { id: 'notion', name: 'Notion' },
  { id: 'google-drive', name: 'Google Drive' },
  { id: 'dropbox', name: 'Dropbox' },
  { id: 'airtable', name: 'Airtable' },
];

// Flow type styling (A and B only for onboarding)
const FLOW_STYLES: Record<'A' | 'B', { flowColor: string; bgColor: string; icon: React.ComponentType<{ className?: string }> }> = {
  A: { flowColor: 'text-blue-600', bgColor: 'bg-blue-50', icon: Database },
  B: { flowColor: 'text-purple-600', bgColor: 'bg-purple-50', icon: FileText },
};

export function ConnectorsStep({ onComplete, onBack }: ConnectorsStepProps) {
  const [selectedConnectors, setSelectedConnectors] = useState<Map<string, 'A' | 'B' | 'C'>>(new Map());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Group connectors by flow type using the classifier (A and B only)
  const connectorCategories = useMemo((): ConnectorCategory[] => {
    const grouped: Record<'A' | 'B', Connector[]> = { A: [], B: [] };

    for (const connector of ONBOARDING_CONNECTORS) {
      const classification = classifyConnector(connector.id);
      const flowType = classification as 'A' | 'B' | 'C';
      // Only include Flow A and B connectors
      if (flowType === 'A' || flowType === 'B') {
        grouped[flowType].push(connector);
      }
    }

    return [
      {
        id: 'structured',
        label: 'Structured Data',
        flowType: 'A',
        flowLabel: 'Flow A',
        ...FLOW_STYLES.A,
        connectors: grouped.A,
      },
      {
        id: 'unstructured',
        label: 'Unstructured Data',
        flowType: 'B',
        flowLabel: 'Flow B',
        ...FLOW_STYLES.B,
        connectors: grouped.B,
      },
    ];
  }, []);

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
    <div className="max-w-2xl mx-auto w-full pt-4">
      {/* Header */}
      <div className="text-center mb-10">
        <h2 className="text-[32px] font-extrabold text-[#1B2544] mb-3 tracking-tight">
          Connect your data sources
        </h2>
        <p className="text-[15px] text-[#5F6E93] font-medium">
          Select tools to integrate (you can add more later)
        </p>
      </div>

      {/* Connector Categories */}
      <div className="space-y-6 mb-6">
        {connectorCategories.map((category) => {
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {category.connectors.map((connector) => {
                  const isSelected = selectedConnectors.has(connector.id);
                  
                  return (
                    <motion.button
                      key={connector.id}
                      onClick={() => toggleConnector(connector.id, category.flowType)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`relative flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 text-[13px] font-bold transition-all duration-200 ${
                        isSelected
                          ? 'border-[#0088FF] bg-[#F4F9FF] text-[#1B2544] shadow-sm'
                          : connector.popular
                          ? 'border-[#D5DAE5] bg-white text-[#1B2544] shadow-sm'
                          : 'border-[#E8ECF2] bg-white text-[#5F6E93] hover:border-[#D5DAE5]'
                      }`}
                    >
                      {connector.popular && !isSelected && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#E5F3FF] rounded-full flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-[#0088FF]" strokeWidth={3} />
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#0088FF]" strokeWidth={3} />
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
      <div className="flex items-center justify-between mt-10">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 text-[#5F6E93] hover:text-[#1B2544] font-bold rounded-lg hover:bg-[#F4F9FF] transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        
        <button
          onClick={handleLaunch}
          disabled={isSubmitting}
          className="w-full max-w-[200px] flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1B2544] text-white font-bold rounded-xl hover:bg-[#2A3B69] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all shadow-md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            </>
          ) : (
            <>
              Launch Focus
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          )}
        </button>
      </div>

      {/* Skip */}
      <div className="text-center mt-6">
        <button
          onClick={handleSkip}
          className="text-[13px] font-medium text-[#7B8AAD] hover:text-[#0088FF] transition-colors"
        >
          Skip — I'll connect tools later
        </button>
      </div>
    </div>
  );
}

export default ConnectorsStep;
