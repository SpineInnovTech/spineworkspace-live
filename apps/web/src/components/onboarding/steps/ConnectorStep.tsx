/**
 * Step 3: Connectors
 * 
 * Connector selection with OAuth flow.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  Cloud, 
  Mail, 
  MessageSquare, 
  FileText,
  Check,
  Plus,
  ChevronLeft,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

interface ConnectorStepProps {
  domain: string;
  onComplete: (connectors: Array<{ provider: string; entityTypes: string[]; flowType: 'A' | 'B' | 'C' }>) => void;
  onBack: () => void;
}

// Connector definitions with Flow classification
const CONNECTORS = [
  // Flow A - Structured (CRM/Support)
  {
    id: 'hubspot',
    name: 'HubSpot',
    category: 'CRM',
    flowType: 'A' as const,
    icon: Database,
    description: 'CRM, marketing, and sales platform',
    popular: true,
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    category: 'CRM',
    flowType: 'A' as const,
    icon: Cloud,
    description: 'Enterprise CRM platform',
    popular: true,
  },
  {
    id: 'zoho',
    name: 'Zoho CRM',
    category: 'CRM',
    flowType: 'A' as const,
    icon: Database,
    description: 'Zoho CRM and business apps',
    popular: false,
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    category: 'Support',
    flowType: 'A' as const,
    icon: MessageSquare,
    description: 'Customer support platform',
    popular: true,
  },
  {
    id: 'freshdesk',
    name: 'Freshdesk',
    category: 'Support',
    flowType: 'A' as const,
    icon: HeadphonesIcon,
    description: 'Customer support software',
    popular: false,
  },
  
  // Flow B - Unstructured (Communication/Documents)
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'Email',
    flowType: 'B' as const,
    icon: Mail,
    description: 'Google email service',
    popular: false,
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Chat',
    flowType: 'B' as const,
    icon: MessageSquare,
    description: 'Team communication',
    popular: false,
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'Docs',
    flowType: 'B' as const,
    icon: FileText,
    description: 'Workspace and documents',
    popular: false,
  },
  {
    id: 'googledrive',
    name: 'Google Drive',
    category: 'Storage',
    flowType: 'B' as const,
    icon: Cloud,
    description: 'File storage and sharing',
    popular: false,
  },
];

// Domain-specific recommended connectors
const DOMAIN_RECOMMENDATIONS: Record<string, string[]> = {
  CS: ['zendesk', 'hubspot', 'freshdesk'],
  SALES: ['salesforce', 'hubspot', 'zoho'],
  REVOPS: ['salesforce', 'hubspot', 'zendesk'],
  PRODUCT: ['notion', 'slack', 'googledrive'],
  MARKETING: ['hubspot', 'salesforce', 'slack'],
  HR: ['slack', 'googledrive', 'notion'],
  FINANCE: ['googledrive', 'salesforce', 'hubspot'],
  GENERAL: ['hubspot', 'slack', 'gmail'],
};

// Simple icon component
function HeadphonesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
  );
}

export function ConnectorStep({ domain, onComplete, onBack }: ConnectorStepProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [connected, setConnected] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get recommended connectors for this domain
  const recommended = DOMAIN_RECOMMENDATIONS[domain] || DOMAIN_RECOMMENDATIONS.GENERAL;

  const toggleConnector = (connectorId: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(connectorId)) {
        next.delete(connectorId);
      } else {
        next.add(connectorId);
      }
      return next;
    });
  };

  const handleConnect = async (connectorId: string) => {
    setError(null);
    
    // In production, this would open OAuth popup
    // For now, simulate OAuth flow
    const connector = CONNECTORS.find(c => c.id === connectorId);
    if (!connector) return;

    // Simulate OAuth window
    console.log(`[Onboarding] Opening OAuth for ${connector.name}`);
    
    // Simulate successful auth after delay
    await new Promise(r => setTimeout(r, 1500));
    
    setConnected(prev => new Set([...prev, connectorId]));
    
    // Auto-select if successfully connected
    if (!selected.has(connectorId)) {
      setSelected(prev => new Set([...prev, connectorId]));
    }
  };

  const handleSubmit = async () => {
    if (selected.size === 0) {
      setError('Please select at least one connector');
      return;
    }

    // Check that all selected connectors are connected
    const notConnected = Array.from(selected).filter(id => !connected.has(id));
    if (notConnected.length > 0) {
      setError(`Please connect ${notConnected.length} selected connector(s)`);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Build connectors array
      const connectors = Array.from(selected).map(id => {
        const connector = CONNECTORS.find(c => c.id === id)!;
        return {
          provider: connector.id,
          entityTypes: [], // Will be selected in next step for Flow A
          flowType: connector.flowType,
        };
      });

      // Simulate API call
      await new Promise(r => setTimeout(r, 500));

      onComplete(connectors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save connectors');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group by category
  const grouped = CONNECTORS.reduce((acc, connector) => {
    if (!acc[connector.category]) {
      acc[connector.category] = [];
    }
    acc[connector.category].push(connector);
    return acc;
  }, {} as Record<string, typeof CONNECTORS>);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Connect your tools
        </h2>
        <p className="text-gray-500">
          IntegrateWise works best when connected to your existing systems
        </p>
      </div>

      {/* Recommended banner */}
      <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-100 rounded-lg mb-6">
        <AlertCircle className="w-5 h-5 text-blue-500" />
        <p className="text-sm text-blue-700">
          <strong>Recommended for {domain}:</strong> We've highlighted the most popular integrations for your domain.
        </p>
      </div>

      {/* Connector grid */}
      <div className="space-y-6 mb-8">
        {Object.entries(grouped).map(([category, connectors]) => (
          <div key={category}>
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              {category}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {connectors.map(connector => {
                const isSelected = selected.has(connector.id);
                const isConnected = connected.has(connector.id);
                const isRecommended = recommended.includes(connector.id);
                const Icon = connector.icon;
                
                return (
                  <motion.div
                    key={connector.id}
                    whileHover={{ scale: 1.01 }}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-100 bg-white'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      isConnected ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {connector.name}
                        </span>
                        {isRecommended && (
                          <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
                            Recommended
                          </span>
                        )}
                        {connector.popular && (
                          <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate">
                        {connector.description}
                      </p>
                      <span className={`text-xs ${
                        connector.flowType === 'A' ? 'text-blue-600' :
                        connector.flowType === 'B' ? 'text-green-600' :
                        'text-purple-600'
                      }`}>
                        Flow {connector.flowType}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {!isConnected ? (
                        <button
                          onClick={() => handleConnect(connector.id)}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          Connect
                        </button>
                      ) : (
                        <button
                          onClick={() => toggleConnector(connector.id)}
                          className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
                            isSelected
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          {isSelected ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1 px-6 py-2.5 text-gray-600 hover:text-gray-900 font-medium transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {selected.size} connector{selected.size !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={handleSubmit}
            disabled={selected.size === 0 || isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Continue
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConnectorStep;
