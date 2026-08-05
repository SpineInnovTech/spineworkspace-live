/**
 * useOnboarding Hook - Onboarding state and actions
 */

'use client';

import React from 'react';
import { useAuthOnboarding } from '../components/AuthOnboardingProvider';
import type { OnboardingData } from '../types';

export function useOnboarding() {
  const {
    user,
    loading,
    error,
    completeOnboarding,
    getOnboardingStatus,
  } = useAuthOnboarding();

  const [onboardingData, setOnboardingData] = React.useState<Partial<OnboardingData>>({
    connectors: {},
    userName: user?.name || '',
    workspacePreference: 'WORK',
    notifications: true,
  });
  const [currentStep, setCurrentStep] = React.useState(0);

  const isComplete = user?.metadata.onboardingComplete ?? false;

  const updateStepData = React.useCallback((data: Partial<OnboardingData>) => {
    setOnboardingData(prev => ({ ...prev, ...data }));
  }, []);

  const nextStep = React.useCallback(() => {
    setCurrentStep(prev => prev + 1);
  }, []);

  const prevStep = React.useCallback(() => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  }, []);

  const submitOnboarding = React.useCallback(async () => {
    await completeOnboarding(onboardingData as OnboardingData);
  }, [completeOnboarding, onboardingData]);

  return {
    // State
    onboardingData,
    currentStep,
    isComplete,
    loading,
    error,

    // Actions
    updateStepData,
    nextStep,
    prevStep,
    submitOnboarding,
    getOnboardingStatus,
  };
}