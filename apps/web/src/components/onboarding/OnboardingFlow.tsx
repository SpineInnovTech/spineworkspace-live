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
import { Logo } from '@/components/landing/Logo';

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
          useCase: data.useCase as any,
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
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col font-sans">
      {/* Header */}
      <header className="px-8 py-6 w-full max-w-[1200px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Logo width={140} />
          {currentStep < 4 && (
            <span className="font-bold text-[#1E2A4A] text-lg">
              Step {currentStep + 1} of 4
            </span>
          )}
        </div>
        <div className="text-[#7A8595] font-medium">~15s</div>
      </header>

      {/* Progress bar */}
      {currentStep < 4 && (
        <div className="w-full max-w-[1200px] mx-auto flex gap-3 px-8 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i <= currentStep ? "bg-[#3B82F6]" : "bg-[#E1E5EB]"
              }`}
            />
          ))}
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 w-full max-w-[1120px] mx-auto px-8 pb-20">
        <div className="bg-white rounded-[24px] shadow-sm p-12 min-h-[600px] relative">
          {/* We only render the big logo inside the step component if it desires, but the user image shows the logo inside the white container explicitly for Step 1. Wait, let's put it in the step component. */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm absolute bottom-12 left-12 right-12"
            >
              {error}
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}

export default OnboardingFlow;
