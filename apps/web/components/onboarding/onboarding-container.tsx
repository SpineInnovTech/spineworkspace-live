"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getDataProvider } from "@/lib/data";
import { OnboardingLayout } from "./layout";
import { IdentityStep, RoleStep, DepartmentStep, IndustryStep, ConfirmStep } from "./steps";
import type { Department, Industry, Role } from "@/lib/data/types";

interface OnboardingContainerProps {
  userId: string;
  tenantId: string;
  initialName?: string;
  initialEmail?: string;
}

export function OnboardingContainer({
  userId,
  tenantId,
  initialName = "",
  initialEmail = "",
}: OnboardingContainerProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // Form state
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [tenant, setTenant] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [department, setDepartment] = useState<Department | null>(null);
  const [industry, setIndustry] = useState<Industry | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation
  const isIdentityValid =
    name.trim().length > 0 && email.trim().length > 0 && tenant.trim().length > 0;
  const isRoleValid = role !== null;
  const isDepartmentValid = department !== null;
  const isIndustryValid = industry !== null;
  const isConfirmValid = isIdentityValid && isRoleValid && isDepartmentValid && isIndustryValid;

  const steps = [
    { id: 1, label: "Identity", completed: isIdentityValid, current: currentStep === 1 },
    { id: 2, label: "Role", completed: isRoleValid, current: currentStep === 2 },
    { id: 3, label: "Department", completed: isDepartmentValid, current: currentStep === 3 },
    { id: 4, label: "Industry", completed: isIndustryValid, current: currentStep === 4 },
    { id: 5, label: "Confirm", completed: isConfirmValid, current: currentStep === 5 },
  ];

  const getStepIsValid = useCallback(() => {
    switch (currentStep) {
      case 1:
        return isIdentityValid;
      case 2:
        return isRoleValid;
      case 3:
        return isDepartmentValid;
      case 4:
        return isIndustryValid;
      case 5:
        return isConfirmValid;
      default:
        return false;
    }
  }, [
    currentStep,
    isIdentityValid,
    isRoleValid,
    isDepartmentValid,
    isIndustryValid,
    isConfirmValid,
  ]);

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  function getDomainRouteForRole(role: Role | null): string {
    switch (role) {
      case "founder":
        return "/founder";
      case "sales-rep":
      case "sales-manager":
        return "/sales";
      case "revops":
        return "/revops";
      case "cs-manager":
      case "support":
        return "/customer-success";
      case "marketing":
        return "/marketing";
      case "finance":
        return "/finance";
      case "operations":
        return "/operations";
      case "product":
        return "/products";
      case "engineering":
        return "/engineering";
      case "admin":
        return "/admin";
      case "hr":
      case "legal":
      default:
        return "/workspace";
    }
  }

  const handleContinue = async () => {
    if (currentStep === 5) {
      // Final submission - persist UserProfile
      setIsSubmitting(true);
      try {
        const provider = getDataProvider();
        const targetDomain = getDomainRouteForRole(role);

        // Create or update user profile
        const existingProfile = await provider.profiles.get(userId);
        if (existingProfile) {
          await provider.profiles.update(userId, {
            name,
            email,
            role: role!,
            department: department!,
            industry: industry!,
            onboardedAt: new Date().toISOString(),
          });
        } else {
          await provider.profiles.create({
            userId,
            tenantId,
            name,
            email,
            role: role!,
            department: department!,
            industry: industry!,
            onboardedAt: new Date().toISOString(),
          });
        }

        // Log audit event
        await provider.audit.log({
          tenantId,
          actorId: userId,
          action: "onboarding_completed",
          entity: "user_profile",
          entityId: userId,
          metadata: { role, department, industry, primaryDomain: targetDomain },
        });

        // Redirect directly to the role's primary domain projection
        router.push(targetDomain);
      } catch (error) {
        console.error("[v0] Onboarding submission error:", error);
        setIsSubmitting(false);
      }
    } else if (getStepIsValid()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleEdit = (step: number) => {
    setCurrentStep(step);
  };

  return (
    <OnboardingLayout
      steps={steps}
      currentStep={currentStep}
      onBack={handleBack}
      onContinue={handleContinue}
      continueDisabled={!getStepIsValid() || isSubmitting}
    >
      {currentStep === 1 && (
        <IdentityStep
          name={name}
          email={email}
          tenant={tenant}
          onNameChange={setName}
          onEmailChange={setEmail}
          onTenantChange={setTenant}
          isValid={isIdentityValid}
        />
      )}

      {currentStep === 2 && <RoleStep selectedRole={role} onRoleSelect={setRole} />}

      {currentStep === 3 && (
        <DepartmentStep selectedDepartment={department} onDepartmentSelect={setDepartment} />
      )}

      {currentStep === 4 && (
        <IndustryStep selectedIndustry={industry} onIndustrySelect={setIndustry} />
      )}

      {currentStep === 5 && (
        <ConfirmStep
          name={name}
          tenant={tenant}
          role={role}
          department={department}
          industry={industry}
          onEdit={handleEdit}
        />
      )}
    </OnboardingLayout>
  );
}
