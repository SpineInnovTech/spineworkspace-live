/**
 * Step 3: Goals & Workspace
 *
 * User selects primary goal and creates their first workspace.
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  Database,
  Sparkles,
  Target,
  Users,
  Zap,
  Check,
} from "lucide-react";

interface GoalsStepProps {
  onComplete: (data: { goal: string; workspaceName: string; workspaceType: string }) => void;
  onBack: () => void;
}

const GOALS = [
  {
    id: "organize",
    label: "Organize knowledge",
    icon: Database,
    iconColor: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    id: "insights",
    label: "Get insights",
    icon: Sparkles,
    iconColor: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    id: "context",
    label: "Track context",
    icon: Target,
    iconColor: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    id: "team",
    label: "Improve team",
    icon: Users,
    iconColor: "text-orange-600",
    bgColor: "bg-orange-50",
  },
  {
    id: "automate",
    label: "Automate work",
    icon: Zap,
    iconColor: "text-pink-600",
    bgColor: "bg-pink-50",
  },
];

const WORKSPACE_TYPES = [
  { id: "company", label: "Company" },
  { id: "department", label: "Department" },
  { id: "client", label: "Client" },
  { id: "project", label: "Project" },
];

export function GoalsStep({ onComplete, onBack }: GoalsStepProps) {
  const [selectedGoal, setSelectedGoal] = useState<string>("organize");
  const [workspaceName, setWorkspaceName] = useState("Acme Corp");
  const [workspaceType, setWorkspaceType] = useState("client");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContinue = async () => {
    if (!selectedGoal || !workspaceName) return;

    setIsSubmitting(true);
    onComplete({
      goal: selectedGoal,
      workspaceName,
      workspaceType,
    });
    setIsSubmitting(false);
  };

  const canContinue = selectedGoal && workspaceName;

  return (
    <div className="max-w-5xl mx-auto w-full pt-2">
      <div className="text-center mb-8">
        <h2 className="text-[28px] md:text-[36px] leading-[1.08] font-extrabold text-[#19233B] mb-3 tracking-[-0.02em]">
          Set your goals & workspace
        </h2>
        <p className="text-[16px] md:text-[18px] leading-[1.12] text-[#3F4F67] font-medium">
          Choose your primary goal and create your first workspace
        </p>
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-[#2A3442] mb-4">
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
                className={`relative min-h-[110px] flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 ${
                  isSelected
                    ? "border-[#2A5BE8] bg-[#F2F6FF] shadow-[0_14px_30px_-28px_rgba(27,37,68,0.45)]"
                    : "border-[#D6DEE9] bg-white hover:border-[#BFCBDE]"
                }`}
              >
                {isSelected && (
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 bg-[#2A5BE8] rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                )}
                <div
                  className={`w-10 h-10 rounded-lg ${goal.bgColor} flex items-center justify-center mb-2`}
                >
                  <Icon className={`w-5 h-5 ${goal.iconColor}`} strokeWidth={2} />
                </div>
                <span
                  className={`text-[13px] font-semibold text-center leading-tight ${isSelected ? "text-[#1B2544]" : "text-[#445872]"}`}
                >
                  {goal.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#E1E5EB] my-6" />

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-[#2A3442] mb-3">Create your first workspace</h3>

        <div className="mb-5">
          <label className="block text-sm font-semibold text-[#1B2544] mb-2">Workspace Name</label>
          <input
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            className="w-full h-[48px] px-4 border-2 border-[#D6DEE9] rounded-xl focus:ring-4 focus:ring-[#4F73F4]/10 focus:border-[#4F73F4] outline-none text-[#1B2544] text-[15px] font-medium transition-all"
            placeholder="Enter workspace name"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {WORKSPACE_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setWorkspaceType(type.id)}
              className={`h-[44px] px-4 rounded-xl border-2 text-[14px] font-semibold transition-all duration-200 ${
                workspaceType === type.id
                  ? "border-[#4F73F4] bg-[#F2F6FF] text-[#2447C7]"
                  : "border-[#D6DEE9] text-[#4E5E77] hover:border-[#BFCBDE] bg-white"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 mt-8">
        <button
          onClick={onBack}
          className="h-[48px] min-w-[100px] flex items-center justify-center gap-2 px-5 text-[#4C5D78] border border-[#D3DCEA] hover:border-[#BFC9DA] font-semibold rounded-xl bg-white transition-all text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <button
          onClick={handleContinue}
          disabled={!canContinue || isSubmitting}
          className={`h-[48px] flex-1 flex items-center justify-center gap-2 rounded-xl text-[15px] font-bold transition-all ${
            canContinue && !isSubmitting
              ? "bg-[#2A5BE8] text-white hover:bg-[#234FD1]"
              : "bg-[#A8B7F2] text-white/85 cursor-not-allowed"
          }`}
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
