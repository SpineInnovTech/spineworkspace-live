/**
 * Step 2: Domain
 * 
 * Department and industry selection.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Headphones, 
  TrendingUp, 
  Settings, 
  Code, 
  Megaphone, 
  Users,
  Briefcase,
  Calculator,
  ArrowRight,
  ChevronLeft
} from 'lucide-react';

interface DomainStepProps {
  onComplete: (data: { domain: string; industry?: string; department?: string }) => void;
  onBack: () => void;
}

const DOMAINS = [
  { 
    id: 'CS', 
    label: 'Customer Success', 
    description: 'Support, account management, and customer retention',
    icon: Headphones,
    color: 'blue',
  },
  { 
    id: 'SALES', 
    label: 'Sales', 
    description: 'Pipeline management and revenue operations',
    icon: TrendingUp,
    color: 'green',
  },
  { 
    id: 'REVOPS', 
    label: 'Revenue Operations', 
    description: 'Cross-functional revenue optimization',
    icon: Settings,
    color: 'purple',
  },
  { 
    id: 'PRODUCT', 
    label: 'Product', 
    description: 'Product management and development',
    icon: Code,
    color: 'orange',
  },
  { 
    id: 'MARKETING', 
    label: 'Marketing', 
    description: 'Campaigns, leads, and brand management',
    icon: Megaphone,
    color: 'pink',
  },
  { 
    id: 'HR', 
    label: 'Human Resources', 
    description: 'People operations and talent management',
    icon: Users,
    color: 'indigo',
  },
  { 
    id: 'FINANCE', 
    label: 'Finance', 
    description: 'Financial operations and accounting',
    icon: Calculator,
    color: 'emerald',
  },
  { 
    id: 'GENERAL', 
    label: 'General / Other', 
    description: 'Cross-functional or other use cases',
    icon: Briefcase,
    color: 'gray',
  },
];

const INDUSTRIES = [
  'Technology',
  'Financial Services',
  'Healthcare',
  'E-commerce',
  'Manufacturing',
  'Professional Services',
  'Education',
  'Media & Entertainment',
  'Real Estate',
  'Other',
];

export function DomainStep({ onComplete, onBack }: DomainStepProps) {
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedDomain) return;

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(r => setTimeout(r, 300));
    
    onComplete({
      domain: selectedDomain,
      industry: selectedIndustry || undefined,
    });
    
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          What best describes your team?
        </h2>
        <p className="text-gray-500">
          We'll customize your experience based on your domain
        </p>
      </div>

      {/* Domain selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {DOMAINS.map((domain) => {
          const Icon = domain.icon;
          const isSelected = selectedDomain === domain.id;
          
          return (
            <motion.button
              key={domain.id}
              onClick={() => setSelectedDomain(domain.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                isSelected
                  ? `border-${domain.color}-500 bg-${domain.color}-50`
                  : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isSelected ? `bg-${domain.color}-500 text-white` : 'bg-gray-100 text-gray-500'
              }`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className={`font-medium ${isSelected ? `text-${domain.color}-900` : 'text-gray-900'}`}>
                  {domain.label}
                </h3>
                <p className={`text-sm mt-0.5 ${isSelected ? `text-${domain.color}-600` : 'text-gray-500'}`}>
                  {domain.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Industry selection */}
      {selectedDomain && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What industry are you in? (Optional)
          </label>
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="">Select an industry...</option>
            {INDUSTRIES.map(industry => (
              <option key={industry} value={industry}>{industry}</option>
            ))}
          </select>
        </motion.div>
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
        
        <button
          onClick={handleSubmit}
          disabled={!selectedDomain || isSubmitting}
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
  );
}

export default DomainStep;
