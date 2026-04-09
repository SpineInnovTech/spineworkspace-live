/**
 * Step 1: Welcome + Use Case Selection
 *
 * User selects how they'll use IntegrateWise:
 * - Personal: Organize personal work
 * - Work: Professional workflow
 * - Business: Company data & workflows
 */

import React, { useState } from "react";
import { Users, Briefcase, Building2, ArrowRight } from "lucide-react";
import { Logo } from "@/components/common/brand/logo";

interface WelcomeStepProps {
  onComplete: (data: { useCase: "personal" | "work" | "business" }) => void;
}

const USE_CASES = [
  {
    id: "personal" as const,
    label: "Personal",
    description: "Organize personal work",
    icon: Users,
    iconClass: "text-[#9333EA]",
    selectedBorder: "border-[#9333EA]",
    selectedBg: "bg-[#F7F1FF]",
  },
  {
    id: "work" as const,
    label: "Work",
    description: "Professional workflow",
    icon: Briefcase,
    iconClass: "text-[#2563EB]",
    selectedBorder: "border-[#2563EB]",
    selectedBg: "bg-[#F1F6FF]",
  },
  {
    id: "business" as const,
    label: "Business",
    description: "Company data & workflows",
    icon: Building2,
    iconClass: "text-[#16A34A]",
    selectedBorder: "border-[#16A34A]",
    selectedBg: "bg-[#F0FAF3]",
  },
];

export function WelcomeStep({ onComplete }: WelcomeStepProps) {
  const [selected, setSelected] = useState<"personal" | "work" | "business" | null>(null);

  const handleContinue = () => {
    if (selected) {
      onComplete({ useCase: selected });
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full pt-2">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center mb-6">
          <Logo width={132} />
        </div>
        <h2 className="text-[28px] md:text-[36px] leading-[1.06] font-extrabold text-[#19233B] mb-3 tracking-[-0.02em]">
          Welcome to IntegrateWise
        </h2>
        <p className="text-[16px] md:text-[18px] leading-[1.14] font-medium text-[#3F4F67] mb-2">
          Your adaptive knowledge workspace
        </p>
        <p className="text-[15px] text-[#3B4A63] font-semibold mt-4">
          How will you use IntegrateWise?
        </p>
      </div>

      <div className="mb-9 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {USE_CASES.map((useCase) => {
            const Icon = useCase.icon;
            const isSelected = selected === useCase.id;

            return (
              <button
                key={useCase.id}
                onClick={() => setSelected(useCase.id)}
                className={`min-h-[160px] rounded-2xl border-2 px-7 py-6 text-center transition-all duration-200 ${
                  isSelected
                    ? `${useCase.selectedBorder} ${useCase.selectedBg} shadow-[0_12px_36px_-28px_rgba(27,37,68,0.34)]`
                    : "border-[#D8DEE8] bg-white hover:border-[#BFCBDE]"
                }`}
              >
                <Icon className={`w-9 h-9 mx-auto mb-4 ${useCase.iconClass}`} strokeWidth={2} />
                <div className="text-[18px] font-semibold text-[#19233B] mb-2">{useCase.label}</div>
                <div className="text-[14px] text-[#465977] leading-[1.3]">
                  {useCase.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={handleContinue}
        disabled={!selected}
        className={`w-full h-[48px] rounded-xl flex items-center justify-center gap-2 text-[15px] font-bold transition-all ${
          selected
            ? "bg-[#2A5BE8] text-white hover:bg-[#234FD1]"
            : "bg-[#A8B7F2] text-white/85 cursor-not-allowed"
        }`}
      >
        Continue
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}

export default WelcomeStep;
