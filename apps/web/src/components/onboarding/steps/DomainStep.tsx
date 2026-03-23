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

/**
 * Canonical 12×11 model (Department × Industry).
 * Department = trait (functional layer). Industry = resource type (vertical base).
 */
const DEPARTMENTS = [
  { 
    id: 'CUSTOMER_SUCCESS', 
    label: 'Customer Success', 
    description: 'Support, account management, and customer retention',
    icon: Headphones,
    uiDomain: 'CUSTOMER_SUCCESS',
  },
  { 
    id: 'SALES', 
    label: 'Sales', 
    description: 'Pipeline management and revenue operations',
    icon: TrendingUp,
    uiDomain: 'SALES',
  },
  { 
    id: 'REVOPS', 
    label: 'Revenue Operations', 
    description: 'Cross-functional revenue optimization',
    icon: Settings,
    uiDomain: 'REVOPS',
  },
  { 
    id: 'MARKETING', 
    label: 'Marketing', 
    description: 'Campaigns, leads, and brand management',
    icon: Megaphone,
    uiDomain: 'MARKETING',
  },
  { 
    id: 'ENGINEERING', 
    label: 'Engineering', 
    description: 'Delivery, reliability, and technical execution',
    icon: Code,
    uiDomain: 'PRODUCT_ENGINEERING',
  },
  { 
    id: 'PRODUCT', 
    label: 'Product', 
    description: 'Product management and development',
    icon: Code,
    uiDomain: 'PRODUCT_ENGINEERING',
  },
  { 
    id: 'SUPPORT', 
    label: 'Support', 
    description: 'Tickets, SLAs, and customer service operations',
    icon: Headphones,
    uiDomain: 'SERVICE',
  },
  { 
    id: 'SERVICE_OPS', 
    label: 'Service Operations', 
    description: 'Process, quality, and operational excellence for service',
    icon: Settings,
    uiDomain: 'SERVICE',
  },
  { 
    id: 'FINANCE', 
    label: 'Finance', 
    description: 'Financial operations and accounting',
    icon: Calculator,
    uiDomain: 'FINANCE',
  },
  { 
    id: 'LEGAL', 
    label: 'Legal', 
    description: 'Contracts, compliance, and legal operations',
    icon: Briefcase,
    uiDomain: 'BIZOPS',
  },
  { 
    id: 'HR', 
    label: 'Human Resources', 
    description: 'People operations and talent management',
    icon: Users,
    uiDomain: 'BIZOPS',
  },
  { 
    id: 'SUPPLY_CHAIN', 
    label: 'Supply Chain', 
    description: 'Vendors, procurement, inventory, and operations',
    icon: Briefcase,
    uiDomain: 'PROCUREMENT',
  },
];

const INDUSTRIES: Array<{ id: string; label: string }> = [
  { id: 'SAAS_TECH', label: 'SaaS / Technology' },
  { id: 'PROFESSIONAL_SERVICES', label: 'Professional Services' },
  { id: 'HEALTHCARE', label: 'Healthcare' },
  { id: 'EDUCATION', label: 'Education' },
  { id: 'MANUFACTURING', label: 'Manufacturing' },
  { id: 'AUTOMOTIVE', label: 'Automotive' },
  { id: 'RETAIL_COMMERCE', label: 'Retail / Commerce' },
  { id: 'FINANCIAL_SERVICES', label: 'Financial Services' },
  { id: 'LOGISTICS', label: 'Logistics' },
  { id: 'MEDIA', label: 'Media' },
  { id: 'PUBLIC_SECTOR', label: 'Public Sector' },
];

export function DomainStep({ onComplete, onBack }: DomainStepProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedDepartment || !selectedIndustry) return;

    setIsSubmitting(true);
    
    const dept = DEPARTMENTS.find(d => d.id === selectedDepartment);
    const uiDomain = dept?.uiDomain || 'BIZOPS';

    onComplete({
      domain: uiDomain,
      department: selectedDepartment,
      industry: selectedIndustry,
    });
    
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Tell us about your team
        </h2>
        <p className="text-gray-500">
          Your base schema is derived from your department and industry (12×11 Adaptive Spine)
        </p>
      </div>

      {/* Department selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {DEPARTMENTS.map((dept) => {
          const Icon = dept.icon;
          const isSelected = selectedDepartment === dept.id;
          
          return (
            <motion.button
              key={dept.id}
              onClick={() => setSelectedDepartment(dept.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isSelected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
              }`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className={`font-medium ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                  {dept.label}
                </h3>
                <p className={`text-sm mt-0.5 ${isSelected ? 'text-blue-700' : 'text-gray-500'}`}>
                  {dept.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Industry selection */}
      {selectedDepartment && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What industry are you in?
          </label>
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="">Select an industry...</option>
            {INDUSTRIES.map((industry) => (
              <option key={industry.id} value={industry.id}>{industry.label}</option>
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
          disabled={!selectedDepartment || !selectedIndustry || isSubmitting}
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
