/**
 * Schema Selector Component
 * 
 * Step 4 of onboarding: Select which entity types to sync from the connector.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Building2, 
  Briefcase, 
  Mail, 
  Phone, 
  Calendar,
  Check,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

// Entity type definitions
const ENTITY_TYPES = [
  {
    id: 'contact',
    label: 'Contacts',
    description: 'People in your CRM or contact list',
    icon: Users,
    recommended: true,
    category: 'core',
  },
  {
    id: 'account',
    label: 'Accounts',
    description: 'Companies and organizations',
    icon: Building2,
    recommended: true,
    category: 'core',
  },
  {
    id: 'deal',
    label: 'Deals',
    description: 'Opportunities and sales pipeline',
    icon: Briefcase,
    recommended: true,
    category: 'sales',
  },
  {
    id: 'activity',
    label: 'Activities',
    description: 'Calls, meetings, and tasks',
    icon: Calendar,
    recommended: false,
    category: 'activity',
  },
  {
    id: 'email',
    label: 'Emails',
    description: 'Email communications',
    icon: Mail,
    recommended: false,
    category: 'communication',
  },
  {
    id: 'call',
    label: 'Calls',
    description: 'Phone call records',
    icon: Phone,
    recommended: false,
    category: 'communication',
  },
];

interface SchemaSelectorProps {
  connector: string;
  domain: string;
  onSubmit: (selectedTypes: string[]) => void;
  onBack: () => void;
}

export function SchemaSelector({ connector, domain, onSubmit, onBack }: SchemaSelectorProps) {
  const [selected, setSelected] = useState<Set<string>>(() => {
    // Pre-select recommended types
    return new Set(
      ENTITY_TYPES.filter(t => t.recommended).map(t => t.id)
    );
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleType = (typeId: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(typeId)) {
        next.delete(typeId);
      } else {
        next.add(typeId);
      }
      return next;
    });
  };

  const handleSubmit = async () => {
    if (selected.size === 0) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit(Array.from(selected));
    } finally {
      setIsSubmitting(false);
    }
  };

  const groupedTypes = ENTITY_TYPES.reduce((acc, type) => {
    if (!acc[type.category]) {
      acc[type.category] = [];
    }
    acc[type.category].push(type);
    return acc;
  }, {} as Record<string, typeof ENTITY_TYPES>);

  const categoryLabels: Record<string, string> = {
    core: 'Core Entities',
    sales: 'Sales & Pipeline',
    activity: 'Activities',
    communication: 'Communications',
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          What would you like to sync?
        </h2>
        <p className="text-gray-500">
          Select the data types you want to import from {connector}
        </p>
      </div>

      {/* Recommended banner */}
      <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-100 rounded-lg mb-6">
        <AlertCircle className="w-5 h-5 text-blue-500" />
        <p className="text-sm text-blue-700">
          <strong>Recommended:</strong> We've pre-selected the most important data types for {domain} teams.
        </p>
      </div>

      {/* Entity type selection */}
      <div className="space-y-6 mb-8">
        {Object.entries(groupedTypes).map(([category, types]) => (
          <div key={category}>
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              {categoryLabels[category] || category}
            </h3>
            <div className="grid gap-3">
              {types.map(type => {
                const isSelected = selected.has(type.id);
                const Icon = type.icon;
                
                return (
                  <motion.button
                    key={type.id}
                    onClick={() => toggleType(type.id)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-100 bg-white hover:border-gray-200'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center transition-colors ${
                      isSelected ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                          {type.label}
                        </span>
                        {type.recommended && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className={`text-sm ${isSelected ? 'text-blue-600' : 'text-gray-500'}`}>
                        {type.description}
                      </p>
                    </div>
                    
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-6 py-2.5 text-gray-600 hover:text-gray-900 font-medium transition-colors"
        >
          Back
        </button>
        
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {selected.size} type{selected.size !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={handleSubmit}
            disabled={selected.size === 0 || isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Setting up...
              </>
            ) : (
              <>
                Continue
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SchemaSelector;
