/**
 * Step 2: Profile Selection
 * 
 * User selects Industry, Department, and Company Size.
 * This configures the adaptive Spine schema (Backend IP - not exposed).
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Database } from 'lucide-react';

interface ProfileStepProps {
  onComplete: (data: { industry: string; department: string; companySize: string }) => void;
  onBack: () => void;
}

const INDUSTRIES = [
  { id: 'SAAS_TECH', label: 'Technology / SaaS' },
  { id: 'PROFESSIONAL_SERVICES', label: 'Professional Services' },
  { id: 'HEALTHCARE', label: 'Healthcare' },
  { id: 'EDUCATION', label: 'Education' },
  { id: 'MANUFACTURING', label: 'Manufacturing' },
  { id: 'AUTOMOTIVE', label: 'Automotive / Mobility' },
  { id: 'RETAIL_COMMERCE', label: 'Retail / E-commerce' },
  { id: 'FINANCIAL_SERVICES', label: 'Financial Services' },
  { id: 'LOGISTICS', label: 'Logistics / Supply Chain' },
  { id: 'MEDIA', label: 'Media / Entertainment' },
  { id: 'PUBLIC_SECTOR', label: 'Government / Public Sector' },
  { id: 'OTHER', label: 'Other' },
];

const DEPARTMENTS = [
  { id: 'SALES', label: 'Sales', category: 'Revenue & Growth' },
  { id: 'MARKETING', label: 'Marketing', category: 'Revenue & Growth' },
  { id: 'REVOPS', label: 'RevOps', category: 'Revenue & Growth' },
  { id: 'CUSTOMER_SUCCESS', label: 'Customer Success', category: 'Revenue & Growth' },
  { id: 'ENGINEERING', label: 'Engineering', category: 'Technology' },
  { id: 'PRODUCT', label: 'Product Management', category: 'Technology' },
  { id: 'IT', label: 'IT/Technology', category: 'Technology' },
  { id: 'OPERATIONS', label: 'Operations', category: 'Operations' },
  { id: 'SUPPLY_CHAIN', label: 'Supply Chain', category: 'Operations' },
  { id: 'SERVICE_OPS', label: 'Service Operations', category: 'Operations' },
  { id: 'PROJECT_MANAGEMENT', label: 'Project Management', category: 'Operations' },
  { id: 'FINANCE', label: 'Finance/Accounting', category: 'Corporate' },
  { id: 'LEGAL', label: 'Legal', category: 'Corporate' },
  { id: 'HR', label: 'Human Resources', category: 'Corporate' },
];

const COMPANY_SIZES = [
  { id: '1', label: 'Just me' },
  { id: '2-10', label: '2-10 people' },
  { id: '11-50', label: '11-50 people' },
  { id: '51-200', label: '51-200 people' },
  { id: '201-500', label: '201-500 people' },
  { id: '500+', label: '500+ people' },
];

export function ProfileStep({ onComplete, onBack }: ProfileStepProps) {
  const [industry, setIndustry] = useState('');
  const [department, setDepartment] = useState('');
  const [companySize, setCompanySize] = useState('51-200');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContinue = async () => {
    if (!industry || !department) return;
    
    setIsSubmitting(true);
    onComplete({ industry, department, companySize });
    setIsSubmitting(false);
  };

  const canContinue = industry && department;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#2A3442] mb-2">
          Tell us about yourself
        </h2>
        <p className="text-[#7A8595]">
          This configures your adaptive Spine schema
        </p>
      </div>

      {/* BFF Info Banner */}
      <div className="flex items-center gap-2 p-3 bg-purple-50 border border-purple-100 rounded-lg mb-6">
        <Database className="w-4 h-4 text-purple-600" />
        <p className="text-sm text-purple-800">
          <strong>BFF upserts tenant_spine_config</strong> in real-time as you make selections (industry + department + entities + schema)
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Industry */}
        <div>
          <label className="block text-sm font-medium text-[#2A3442] mb-2">
            Industry
          </label>
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full px-3 py-2.5 border border-[#E1E5EB] rounded-lg focus:ring-2 focus:ring-[#5A7AA0] focus:border-transparent outline-none bg-white text-[#2A3442]"
          >
            <option value="">Select...</option>
            {INDUSTRIES.map((ind) => (
              <option key={ind.id} value={ind.id}>{ind.label}</option>
            ))}
          </select>
        </div>

        {/* Department */}
        <div>
          <label className="block text-sm font-medium text-[#2A3442] mb-2">
            Department
          </label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2.5 border border-[#E1E5EB] rounded-lg focus:ring-2 focus:ring-[#5A7AA0] focus:border-transparent outline-none bg-white text-[#2A3442]"
          >
            <option value="">Select...</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept.id} value={dept.id}>{dept.label}</option>
            ))}
          </select>
        </div>

        {/* Company Size */}
        <div>
          <label className="block text-sm font-medium text-[#2A3442] mb-2">
            Company Size
          </label>
          <select
            value={companySize}
            onChange={(e) => setCompanySize(e.target.value)}
            className="w-full px-3 py-2.5 border border-[#E1E5EB] rounded-lg focus:ring-2 focus:ring-[#5A7AA0] focus:border-transparent outline-none bg-white text-[#2A3442]"
          >
            {COMPANY_SIZES.map((size) => (
              <option key={size.id} value={size.id}>{size.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        disabled={!canContinue || isSubmitting}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mb-4"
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

      {/* Back & Skip */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1 px-4 py-2 text-[#7A8595] hover:text-[#2A3442] font-medium transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        
        <button
          onClick={() => onComplete({ industry: 'OTHER', department: 'OPERATIONS', companySize: '51-200' })}
          className="text-sm text-[#7A8595] hover:text-[#5A7AA0] transition-colors"
        >
          Skip for now
        </button>
      </div>

      {/* Footer info */}
      <p className="text-center text-xs text-[#9AA5B3] mt-8">
        Optimized 4-screen flow (43% reduction from 7 screens) · ~3-4 min completion · L0 Onboarding
      </p>
    </div>
  );
}

export default ProfileStep;
