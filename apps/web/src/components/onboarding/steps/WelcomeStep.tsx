/**
 * Step 1: Welcome + Use Case Selection
 * 
 * User selects how they'll use IntegrateWise:
 * - Personal: Organize personal work
 * - Work: Professional workflow  
 * - Business: Company data & workflows
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Briefcase, Building2, ArrowRight } from 'lucide-react';

interface WelcomeStepProps {
  onComplete: (data: { useCase: 'personal' | 'work' | 'business' }) => void;
}

const USE_CASES = [
  {
    id: 'personal' as const,
    label: 'Personal',
    description: 'Organize personal work',
    icon: Users,
    iconColor: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    selectedBorder: 'border-purple-500',
    selectedBg: 'bg-purple-50',
  },
  {
    id: 'work' as const,
    label: 'Work',
    description: 'Professional workflow',
    icon: Briefcase,
    iconColor: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    selectedBorder: 'border-blue-500',
    selectedBg: 'bg-blue-50',
  },
  {
    id: 'business' as const,
    label: 'Business',
    description: 'Company data & workflows',
    icon: Building2,
    iconColor: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    selectedBorder: 'border-emerald-500',
    selectedBg: 'bg-emerald-50',
  },
];

export function WelcomeStep({ onComplete }: WelcomeStepProps) {
  const [selected, setSelected] = useState<'personal' | 'work' | 'business' | null>(null);

  const handleContinue = () => {
    if (selected) {
      onComplete({ useCase: selected });
    }
  };

  return (
    <div className="max-w-2xl mx-auto w-full pt-4">
      {/* Header */}
      <div className="text-center mb-10">
        <h2 className="text-[32px] font-extrabold text-[#1B2544] mb-3 tracking-tight">
          Welcome to IntegrateWise
        </h2>
        <p className="text-[15px] text-[#5F6E93] font-medium">
          How do you plan to use IntegrateWise?
        </p>
      </div>

      {/* Use Case Selection */}
      <div className="mb-10 w-full max-w-3xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {USE_CASES.map((useCase) => {
            const Icon = useCase.icon;
            const isSelected = selected === useCase.id;
            
            return (
              <button
                key={useCase.id}
                onClick={() => setSelected(useCase.id)}
                className={`flex flex-col items-center p-8 rounded-2xl border-2 transition-all duration-200 w-full text-center ${
                  isSelected
                    ? `border-[#0088FF] bg-[#F4F9FF] shadow-sm`
                    : `border-[#E8ECF2] bg-white hover:border-[#D5DAE5] hover:shadow-sm`
                }`}
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors ${
                  isSelected ? 'bg-[#0088FF] text-white' : 'bg-[#F8FAFC] text-[#5F6E93]'
                }`}>
                  <Icon className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <span className={`text-[15px] font-bold mb-1.5 ${isSelected ? 'text-[#1B2544]' : 'text-[#1B2544]'}`}>
                  {useCase.label}
                </span>
                <span className="text-[13px] text-[#7B8AAD] font-medium leading-relaxed">
                  {useCase.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Continue Button */}
      <div className="flex justify-center">
        <button
          onClick={handleContinue}
          disabled={!selected}
          className="w-full max-w-[240px] flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1B2544] text-white font-bold rounded-xl hover:bg-[#2A3B69] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all shadow-md"
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>
  );
}

export default WelcomeStep;
