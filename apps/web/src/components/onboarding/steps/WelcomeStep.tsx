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
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#2A3442] mb-2">
          Welcome to IntegrateWise
        </h2>
        <p className="text-[#7A8595]">
          Your adaptive knowledge operating system
        </p>
      </div>

      {/* Use Case Selection */}
      <div className="mb-8">
        <h3 className="text-center text-[#2A3442] font-medium mb-6">
          How will you use IntegrateWise?
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {USE_CASES.map((useCase) => {
            const Icon = useCase.icon;
            const isSelected = selected === useCase.id;
            
            return (
              <motion.button
                key={useCase.id}
                onClick={() => setSelected(useCase.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex flex-col items-center p-6 rounded-xl border-2 transition-all ${
                  isSelected
                    ? `${useCase.selectedBorder} ${useCase.selectedBg} shadow-sm`
                    : `border-[#E1E5EB] bg-white hover:border-[#C5CCD6]`
                }`}
              >
                <div className={`w-12 h-12 rounded-lg ${useCase.bgColor} flex items-center justify-center mb-3`}>
                  <Icon className={`w-6 h-6 ${useCase.iconColor}`} />
                </div>
                <span className={`font-medium ${isSelected ? 'text-[#2A3442]' : 'text-[#2A3442]'}`}>
                  {useCase.label}
                </span>
                <span className="text-sm text-[#7A8595] mt-1 text-center">
                  {useCase.description}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        disabled={!selected}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#5A7AA0] text-white font-medium rounded-lg hover:bg-[#4A6A8A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Continue
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

export default WelcomeStep;
