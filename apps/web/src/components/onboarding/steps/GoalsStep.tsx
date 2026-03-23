/**
 * Step 3: Goals & Workspace
 * 
 * User selects primary goal and creates their first workspace.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Database, Sparkles, Target, Users, Zap, Check } from 'lucide-react';

interface GoalsStepProps {
  onComplete: (data: { goal: string; workspaceName: string; workspaceType: string }) => void;
  onBack: () => void;
}

const GOALS = [
  {
    id: 'organize',
    label: 'Organize knowledge',
    icon: Database,
    iconColor: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    id: 'insights',
    label: 'Get insights',
    icon: Sparkles,
    iconColor: 'text-purple-600',
    bgColor: 'bg-purple-50',
  },
  {
    id: 'context',
    label: 'Track context',
    icon: Target,
    iconColor: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
  },
  {
    id: 'team',
    label: 'Improve team',
    icon: Users,
    iconColor: 'text-orange-600',
    bgColor: 'bg-orange-50',
  },
  {
    id: 'automate',
    label: 'Automate work',
    icon: Zap,
    iconColor: 'text-pink-600',
    bgColor: 'bg-pink-50',
  },
];

const WORKSPACE_TYPES = [
  { id: 'company', label: 'Company' },
  { id: 'department', label: 'Department' },
  { id: 'client', label: 'Client' },
  { id: 'project', label: 'Project' },
];

export function GoalsStep({ onComplete, onBack }: GoalsStepProps) {
  const [selectedGoal, setSelectedGoal] = useState<string>('');
  const [workspaceName, setWorkspaceName] = useState('Acme Corp');
  const [workspaceType, setWorkspaceType] = useState('client');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContinue = async () => {
    if (!selectedGoal || !workspaceName) return;
    
    setIsSubmitting(true);
    onComplete({ 
      goal: selectedGoal, 
      workspaceName,
      workspaceType 
    });
    setIsSubmitting(false);
  };

  const canContinue = selectedGoal && workspaceName;

  return (
    <div className="max-w-2xl mx-auto w-full pt-4">
      {/* Header */}
      <div className="text-center mb-10">
        <h2 className="text-[32px] font-extrabold text-[#1B2544] mb-3 tracking-tight">
          Set your goals & workspace
        </h2>
        <p className="text-[15px] text-[#5F6E93] font-medium">
          Choose your primary goal and create your first workspace
        </p>
      </div>

      {/* Goals Selection */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-[#2A3442] mb-3">
          What would you like help with first?
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {GOALS.map((goal) => {
            const Icon = goal.icon;
            const isSelected = selectedGoal === goal.id;
            
            return (
              <motion.button
                key={goal.id}
                onClick={() => setSelectedGoal(goal.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200 relative ${
                  isSelected
                    ? 'border-[#0088FF] bg-[#F4F9FF] shadow-sm'
                    : 'border-[#E8ECF2] bg-white hover:border-[#D5DAE5] hover:shadow-sm'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-[#0088FF] rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                )}
                <div className={`w-10 h-10 rounded-lg ${goal.bgColor} flex items-center justify-center mb-2`}>
                  <Icon className={`w-5 h-5 ${goal.iconColor}`} />
                </div>
                <span className={`text-[13px] font-bold text-center leading-tight ${isSelected ? 'text-[#1B2544]' : 'text-[#5F6E93]'}`}>
                  {goal.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-[#E1E5EB] my-6" />

      {/* Workspace Creation */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-[#2A3442] mb-3">
          Create your first workspace
        </h3>
        
        {/* Workspace Name */}
        <div className="mb-5">
          <label className="block text-sm font-bold text-[#1B2544] mb-2">
            Workspace Name
          </label>
          <input
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            className="w-full px-4 py-3 border-2 border-[#E8ECF2] rounded-xl focus:ring-4 focus:ring-[#0088FF]/10 focus:border-[#0088FF] outline-none text-[#1B2544] font-medium transition-all"
            placeholder="Enter workspace name"
          />
        </div>

        {/* Workspace Type */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {WORKSPACE_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setWorkspaceType(type.id)}
              className={`px-4 py-3 rounded-xl border-2 text-[13px] font-bold transition-all duration-200 ${
                workspaceType === type.id
                  ? 'border-[#0088FF] bg-[#F4F9FF] text-[#1B2544]'
                  : 'border-[#E8ECF2] text-[#5F6E93] hover:border-[#D5DAE5] bg-white'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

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
          onClick={handleContinue}
          disabled={!canContinue || isSubmitting}
          className="w-full max-w-[200px] flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1B2544] text-white font-bold rounded-xl hover:bg-[#2A3B69] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all shadow-md"
        >
          {isSubmitting ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Continue
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default GoalsStep;
