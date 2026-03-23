/**
 * Onboarding Flow - 4-Step Redesigned UI
 * 
 * 4-Step Onboarding Journey (matching screenshots):
 * 1. Welcome (use case: Personal/Work/Business)
 * 2. Profile (industry + department + company size)
 * 3. Goals & Workspace (goals + workspace creation)
 * 4. Connectors (data sources with Flow A/B/C)
 * 
 * PRINCIPLE: Schema is Backend IP - Frontend NEVER sees entity_type, field names, or schema structure.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router';
import { 
  initializeSpine, 
  completeOnboarding,
  type InitializeSpineRequest,
} from '@/api/workspace';
import { legacySpine } from '@/lib/api-client';
import { useAuth } from '@/components/auth/auth-provider';

// Step components - New redesigned UI
import { WelcomeStep } from './steps/WelcomeStep';
import { ProfileStep } from './steps/ProfileStep';
import { GoalsStep } from './steps/GoalsStep';
import { ConnectorsStep } from './steps/ConnectorsStep';
import { AILoader } from './AILoader';
import { WorkplaceLoading } from './WorkplaceLoading';

// Types
interface OnboardingData {
  useCase?: 'personal' | 'work' | 'business';
  industry?: string;
  department?: string;
  companySize?: string;
  goal?: string;
  workspaceName?: string;
  workspaceType?: string;
  connectors: Array<{ provider: string; flowType: 'A' | 'B' | 'C' }>;
  creamyJobId?: string;
}

// Map use case + department to domain
const USE_CASE_DOMAINS: Record<string, Record<string, string>> = {
  personal: { default: 'PERSONAL' },
  work: { default: 'BIZOPS' },
  business: {
    SALES: 'SALES',
    MARKETING: 'MARKETING',
    REVOPS: 'REVOPS',
    CUSTOMER_SUCCESS: 'CUSTOMER_SUCCESS',
    ENGINEERING: 'PRODUCT_ENGINEERING',
    PRODUCT: 'PRODUCT_ENGINEERING',
    IT: 'PRODUCT_ENGINEERING',
    OPERATIONS: 'BIZOPS',
    SUPPLY_CHAIN: 'PROCUREMENT',
    SERVICE_OPS: 'SERVICE',
    PROJECT_MANAGEMENT: 'BIZOPS',
    FINANCE: 'FINANCE',
    LEGAL: 'BIZOPS',
    HR: 'BIZOPS',
    default: 'BIZOPS',
  },
};

// Department → activeCtx mapping
const DEPARTMENT_CTX_MAP: Record<string, string> = {
  SALES: 'CTX_SALES',
  MARKETING: 'CTX_MARKETING',
  REVOPS: 'CTX_REVOPS',
  CUSTOMER_SUCCESS: 'CTX_CS',
  SUPPORT: 'CTX_SUPPORT',
  ENGINEERING: 'CTX_TECH',
  PRODUCT: 'CTX_PRODUCT',
  IT: 'CTX_TECH',
  OPERATIONS: 'CTX_BIZOPS',
  SUPPLY_CHAIN: 'CTX_SUPPLY_CHAIN',
  SERVICE_OPS: 'CTX_SERVICE_OPS',
  PROJECT_MANAGEMENT: 'CTX_BIZOPS',
  FINANCE: 'CTX_FINANCE',
  LEGAL: 'CTX_LEGAL',
  HR: 'CTX_HR',
  default: 'CTX_BIZOPS',
};

const STEPS = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'profile', label: 'Profile' },
  { id: 'goals', label: 'Goals' },
  { id: 'connectors', label: 'Connect' },
];

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const storageKey = user?.id ? `iw_onboarding_draft_${user.id}` : null;
  const finishingRef = useRef(false);

  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({ connectors: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore draft
  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { currentStep?: number; data?: OnboardingData };
      if (typeof parsed?.currentStep === 'number') setCurrentStep(parsed.currentStep);
      if (parsed?.data && typeof parsed.data === 'object') setData(parsed.data);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  // Persist draft
  useEffect(() => {
    if (!storageKey || finishingRef.current) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          version: 1,
          currentStep,
          data,
          updatedAt: Date.now(),
        })
      );
    } catch {
      /* ignore */
    }
  }, [currentStep, data, storageKey]);

  // Step 1: Welcome - Use case selection
  const handleWelcomeComplete = useCallback((welcomeData: { useCase: 'personal' | 'work' | 'business' }) => {
    setData(prev => ({ ...prev, useCase: welcomeData.useCase }));
    setCurrentStep(1);
  }, []);

  // Step 2: Profile - Industry, Department, Company Size
  const handleProfileComplete = useCallback((profileData: { industry: string; department: string; companySize: string }) => {
    setData(prev => ({
      ...prev,
      industry: profileData.industry,
      department: profileData.department,
      companySize: profileData.companySize,
    }));
    setCurrentStep(2);
  }, []);

  // Step 3: Goals & Workspace
  const handleGoalsComplete = useCallback((goalsData: { goal: string; workspaceName: string; workspaceType: string }) => {
    setData(prev => ({
      ...prev,
      goal: goalsData.goal,
      workspaceName: goalsData.workspaceName,
      workspaceType: goalsData.workspaceType,
    }));
    setCurrentStep(3);
  }, []);

  // Step 4: Connectors - Launch workspace
  const handleConnectorsComplete = useCallback(async (connectorsData: { connectors: Array<{ provider: string; flowType: 'A' | 'B' | 'C' }> }) => {
    setIsLoading(true);
    setError(null);

    try {
      // Resolve domain from use case + department
      const useCase = data.useCase || 'business';
      const department = data.department || 'OPERATIONS';
      const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
      const domain = domainMap[department] || domainMap.default || 'BIZOPS';

      // Initialize spine (backend handles schema internally)
      const activeCtx = DEPARTMENT_CTX_MAP[department] || DEPARTMENT_CTX_MAP.default;
      
      await legacySpine.initialize({
        connectedApps: connectorsData.connectors.map(c => c.provider),
        role: department,
        userName: data.workspaceName || user?.email?.split('@')[0] || 'User',
        activeCtx,
        orgType: 'PRODUCT',
        industry: data.industry || null,
        departments: [department],
        workspaceName: data.workspaceName || null,
        linkKnowledgeUIToEntity360: 'yes',
      });

      // Initialize spine via API
      const initData: InitializeSpineRequest = {
        domain: domain as any,
        industry: data.industry,
        department,
        connectors: connectorsData.connectors,
      };

      const result = await initializeSpine(initData);

      // Check for creamy job (only Flow A connectors trigger creamy sync)
      const flowAConnectors = connectorsData.connectors.filter(c => c.flowType === 'A');
      const creamyJob = result.syncJobs?.find(j => j.status === 'running');
      if (creamyJob && flowAConnectors.length > 0) {
        setData(prev => ({ ...prev, creamyJobId: creamyJob.jobId, connectors: connectorsData.connectors }));
        setCurrentStep(4); // Show AI Loader
      } else {
        setData(prev => ({ ...prev, connectors: connectorsData.connectors }));
        setCurrentStep(5); // Skip to Workplace Loading
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to launch workspace');
    } finally {
      setIsLoading(false);
    }
  }, [data.department, data.industry, data.useCase, data.workspaceName, user?.email]);

  // AI Loader complete
  const handleLoaderComplete = useCallback(() => {
    setCurrentStep(5);
  }, []);

  // Workplace ready - complete onboarding
  const handleWorkplaceReady = useCallback(async () => {
    setIsLoading(true);

    try {
      await completeOnboarding({
        preferences: {
          useCase: data.useCase,
          industry: data.industry,
          department: data.department,
          companySize: data.companySize,
          goal: data.goal,
          workspaceName: data.workspaceName,
          workspaceType: data.workspaceType,
          connectors: data.connectors.map(c => c.provider),
        },
      });

      // Update user metadata
      if (user) {
        const useCase = data.useCase || 'business';
        const department = data.department || 'OPERATIONS';
        const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
        const domain = domainMap[department] || domainMap.default || 'BIZOPS';

        await updateUser({
          onboarding_complete: true,
          domain,
          department,
          userName: data.workspaceName || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        });
      }

      // Clear draft
      finishingRef.current = true;
      if (storageKey) {
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          /* ignore */
        }
      }

      onComplete();
      navigate('/app');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete onboarding');
    } finally {
      setIsLoading(false);
    }
  }, [data, navigate, onComplete, storageKey, updateUser, user]);

  const handleBack = useCallback(() => {
    if (currentStep > 0 && currentStep < 4) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  // Render current step
  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <WelcomeStep onComplete={handleWelcomeComplete} />;
      
      case 1:
        return <ProfileStep onComplete={handleProfileComplete} onBack={handleBack} />;
      
      case 2:
        return <GoalsStep onComplete={handleGoalsComplete} onBack={handleBack} />;
      
      case 3:
        return <ConnectorsStep onComplete={handleConnectorsComplete} onBack={handleBack} />;
      
      case 4:
        return (
          <AILoader
            jobId={data.creamyJobId || ''}
            connector={data.connectors[0]?.provider || 'CRM'}
            onComplete={handleLoaderComplete}
          />
        );
      
      case 5:
        return (
          <WorkplaceLoading
            onStart={async () => {}}
            onReady={handleWorkplaceReady}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Header */}
      <header className="bg-white border-b border-[#E1E5EB]">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-[#5A7AA0] to-[#C97A8A] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IW</span>
              </div>
              <span className="font-semibold text-[#2A3442]">IntegrateWise</span>
            </div>
            {currentStep < 4 && (
              <div className="text-sm text-[#7A8595]">
                Step {currentStep + 1} of 4
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Progress bar */}
      {currentStep < 4 && (
        <div className="bg-white border-b border-[#E1E5EB]">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex items-center">
              {STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center flex-1">
                  <div className={`flex items-center gap-2 ${
                    index <= currentStep ? 'text-[#5A7AA0]' : 'text-[#C5CCD6]'
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                      index < currentStep
                        ? 'bg-[#5A7AA0] text-white'
                        : index === currentStep
                        ? 'bg-blue-50 text-[#5A7AA0] border-2 border-[#5A7AA0]'
                        : 'bg-[#F0F2F5] text-[#9AA5B3]'
                    }`}>
                      {index < currentStep ? (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {step.label}
                    </span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 ${
                      index < currentStep ? 'bg-[#5A7AA0]' : 'bg-[#E1E5EB]'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm"
          >
            {error}
          </motion.div>
        )}
      </main>
    </div>
  );
}

export default OnboardingFlow;
