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
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#2A3442] mb-2">
          Set your goals & workspace
        </h2>
        <p className="text-[#7A8595]">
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
                className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all relative ${
                  isSelected
                    ? 'border-[#5A7AA0] bg-blue-50/50'
                    : 'border-[#E1E5EB] bg-white hover:border-[#C5CCD6]'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-[#5A7AA0] rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
                <div className={`w-10 h-10 rounded-lg ${goal.bgColor} flex items-center justify-center mb-2`}>
                  <Icon className={`w-5 h-5 ${goal.iconColor}`} />
                </div>
                <span className="text-xs text-center text-[#2A3442] leading-tight">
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
        <div className="mb-4">
          <label className="block text-sm text-[#5A6575] mb-2">
            Workspace Name
          </label>
          <input
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            className="w-full px-4 py-3 border border-[#E1E5EB] rounded-lg focus:ring-2 focus:ring-[#5A7AA0] focus:border-transparent outline-none text-[#2A3442]"
            placeholder="Enter workspace name"
          />
        </div>

        {/* Workspace Type */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {WORKSPACE_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setWorkspaceType(type.id)}
              className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                workspaceType === type.id
                  ? 'border-[#5A7AA0] bg-blue-50 text-[#5A7AA0]'
                  : 'border-[#E1E5EB] text-[#5A6575] hover:border-[#C5CCD6]'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Continue Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-[#E1E5EB] text-[#5A6575] font-medium rounded-lg hover:border-[#C5CCD6] transition-colors"
        >
          Back
        </button>
        
        <button
          onClick={handleContinue}
          disabled={!canContinue || isSubmitting}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#5A7AA0] text-white font-medium rounded-lg hover:bg-[#4A6A8A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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

export default GoalsStep;
