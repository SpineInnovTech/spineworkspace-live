/**
 * Onboarding Flow - Clean Architecture Implementation
 * 
 * 6-Step Onboarding Journey:
 * 1. Identity (brand/domain selection)
 * 2. Domain (department/industry)
 * 3. Connectors (Flow A/B/C selection)
 * 4. Schema (entity type selection)
 * 5. AI Loader (Creamy Layer)
 * 6. Workplace Loading (Normalizer)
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

// Step components
import { IdentityStep } from './steps/IdentityStep';
import { DomainStep } from './steps/DomainStep';
import { ConnectorStep } from './steps/ConnectorStep';
import { SchemaSelector } from './SchemaSelector';
import { AILoader } from './AILoader';
import { WorkplaceLoading } from './WorkplaceLoading';

// Types
interface ConnectorSelection {
  provider: string;
  entityTypes: string[];
  flowType: 'A' | 'B' | 'C';
}

interface OnboardingData {
  name?: string;
  workspace?: string;
  domain?: string;
  industry?: string;
  department?: string;
  connectors: ConnectorSelection[];
  connectorSelectedIds?: string[];
  connectorConnectedIds?: string[];
  creamyJobId?: string;
}

const DOMAIN_METADATA_MAP: Record<string, string> = {
  CUSTOMER_SUCCESS: 'CUSTOMER_SUCCESS',
  SALES: 'SALES',
  REVOPS: 'REVOPS',
  MARKETING: 'MARKETING',
  PRODUCT_ENGINEERING: 'PRODUCT_ENGINEERING',
  FINANCE: 'FINANCE',
  SERVICE: 'SERVICE',
  PROCUREMENT: 'PROCUREMENT',
  IT_ADMIN: 'IT_ADMIN',
  STUDENT_TEACHER: 'STUDENT_TEACHER',
  PERSONAL: 'PERSONAL',
  BIZOPS: 'BIZOPS',
};

// UI domain → default department (12×11). Used only as a defensive fallback when
// a legacy draft or older onboarding path didn't capture department explicitly.
const DOMAIN_TO_DEFAULT_DEPARTMENT: Record<string, string> = {
  CUSTOMER_SUCCESS: 'CUSTOMER_SUCCESS',
  SALES: 'SALES',
  REVOPS: 'REVOPS',
  MARKETING: 'MARKETING',
  PRODUCT_ENGINEERING: 'ENGINEERING',
  FINANCE: 'FINANCE',
  SERVICE: 'SUPPORT',
  PROCUREMENT: 'SUPPLY_CHAIN',
  BIZOPS: 'SALES',
};

// Department (trait) → activeCtx mapping for tenant_spine_config progressive hydration.
const DEPARTMENT_CTX_MAP: Record<string, string> = {
  SALES: 'CTX_SALES',
  MARKETING: 'CTX_MARKETING',
  REVOPS: 'CTX_REVOPS',
  CUSTOMER_SUCCESS: 'CTX_CS',
  SUPPORT: 'CTX_SUPPORT',
  ENGINEERING: 'CTX_TECH',
  PRODUCT: 'CTX_PRODUCT',
  FINANCE: 'CTX_FINANCE',
  LEGAL: 'CTX_LEGAL',
  HR: 'CTX_HR',
  SUPPLY_CHAIN: 'CTX_SUPPLY_CHAIN',
  SERVICE_OPS: 'CTX_SERVICE_OPS',
  BIZOPS: 'CTX_BIZOPS',
};

const STEPS = [
  { id: 'identity', label: 'Identity' },
  { id: 'domain', label: 'Domain' },
  { id: 'connectors', label: 'Connectors' },
  { id: 'schema', label: 'Schema' },
  { id: 'loader', label: 'AI Loader' },
  { id: 'activate', label: 'Activate' },
];

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const storageKey = user?.id ? `iw_onboarding_draft_${user.id}` : null;
  const finishingRef = useRef(false);
  const activationStartedRef = useRef(false);

  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({ connectors: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore onboarding draft (critical for OAuth redirects where /app unmounts).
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

  // Persist draft across navigation.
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

  // Step 1: Identity - Brand/domain selection
  const handleIdentityComplete = useCallback((identity: { name: string; workspace: string }) => {
    setData(prev => ({
      ...prev,
      name: identity.name,
      workspace: identity.workspace,
    }));
    setCurrentStep(1);
  }, []);

  // Step 2: Domain - Department/industry selection
  const handleDomainComplete = useCallback((domain: { domain: string; industry?: string; department?: string }) => {
    setData(prev => ({
      ...prev,
      domain: domain.domain,
      industry: domain.industry,
      department: domain.department,
    }));
    setCurrentStep(2);
  }, []);

  // Step 3: Connectors - OAuth flow for selected connectors
  const handleConnectorsComplete = useCallback((connectors: ConnectorSelection[]) => {
    const ids = connectors.map(c => c.provider);
    setData(prev => ({
      ...prev,
      connectors,
      connectorSelectedIds: ids,
      connectorConnectedIds: ids,
    }));
    setCurrentStep(3);
  }, []);

  const handleConnectorStateChange = useCallback(
    (state: { selected: string[]; connected: string[] }) => {
      setData(prev => ({
        ...prev,
        connectorSelectedIds: state.selected,
        connectorConnectedIds: state.connected,
      }));
    },
    []
  );

  // Step 4: Schema - Entity type selection
  const handleSchemaSubmit = useCallback(async (selectedTypes: string[]) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Ensure tenant_spine_config is hydrated before Loader/Normalizer runs.
      const department =
        data.department || DOMAIN_TO_DEFAULT_DEPARTMENT[data.domain || ''] || 'SALES';
      const connectedApps = Array.from(new Set(data.connectors.map(c => c.provider)));
      await legacySpine.initialize({
        connectedApps,
        role: department,
        userName: data.name || user?.email?.split('@')[0] || 'User',
        activeCtx: DEPARTMENT_CTX_MAP[department] || 'CTX_BIZOPS',
        orgType: 'PRODUCT',
        industry: data.industry || null,
        departments: [department],
        workspaceName: data.workspace || null,
        linkKnowledgeUIToEntity360: 'yes',
      });

      // Update connector with selected types (Flow A only)
      const updatedConnectors = data.connectors.map(c =>
        c.flowType === 'A'
          ? {
              ...c,
              entityTypes: selectedTypes,
            }
          : c
      );
      
      setData(prev => ({ ...prev, connectors: updatedConnectors }));
      
      // Initialize spine with schema
      const initData: InitializeSpineRequest = {
        domain: data.domain as any,
        industry: data.industry,
        department,
        connectors: updatedConnectors,
      };
      
      const result = await initializeSpine(initData);
      
      // Store creamy job ID if Flow A connector
      const creamyJob = result.syncJobs?.find(j => j.status === 'running');
      if (creamyJob) {
        setData(prev => ({ ...prev, creamyJobId: creamyJob.jobId }));
        setCurrentStep(4);
      } else {
        setCurrentStep(5);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize workspace');
    } finally {
      setIsLoading(false);
    }
  }, [data.connectors, data.department, data.domain, data.industry, data.name, data.workspace, user?.email]);

  // Step 5: AI Loader - Creamy Layer progress
  const handleLoaderComplete = useCallback(() => {
    setCurrentStep(5);
  }, []);

  const startActivation = useCallback(async () => {
    if (activationStartedRef.current) return;
    activationStartedRef.current = true;

    try {
      await completeOnboarding({
        preferences: {
          name: data.name,
          workspace: data.workspace,
          domain: data.domain,
          industry: data.industry,
          department:
            data.department || DOMAIN_TO_DEFAULT_DEPARTMENT[data.domain || ''] || undefined,
        },
      });
    } catch (err) {
      activationStartedRef.current = false;
      setError(err instanceof Error ? err.message : 'Failed to start activation');
    }
  }, [data.department, data.domain, data.industry, data.name, data.workspace]);

  // Step 6: Workplace Loading - Normalizer progress
  const handleWorkplaceReady = useCallback(async () => {
    setIsLoading(true);
    
    try {
      if (user) {
        const resolvedDepartment =
          data.department || DOMAIN_TO_DEFAULT_DEPARTMENT[data.domain || ''] || undefined;
        const metadata = {
          onboarding_complete: true,
          domain: DOMAIN_METADATA_MAP[data.domain || 'BIZOPS'] || 'BIZOPS',
          userName: data.name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          department: resolvedDepartment,
        };

        await updateUser(metadata);
        localStorage.setItem(`iw_onboarding_${user.id}`, JSON.stringify(metadata));
      }

      // Clear the onboarding draft so future sessions don't "resume" onboarding.
      finishingRef.current = true;
      if (storageKey) {
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          /* ignore */
        }
      }
      
      // Call parent onComplete
      onComplete();
      
      // Navigate to workspace
      navigate('/app');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete onboarding');
    } finally {
      setIsLoading(false);
    }
  }, [data, navigate, onComplete, updateUser, user]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  // Render current step
  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <IdentityStep
            onComplete={handleIdentityComplete}
          />
        );
      
      case 1:
        return (
          <DomainStep
            onComplete={handleDomainComplete}
            onBack={handleBack}
          />
        );
      
      case 2:
        return (
          <ConnectorStep
            domain={data.domain || 'BIZOPS'}
            initialSelected={data.connectorSelectedIds}
            initialConnected={data.connectorConnectedIds}
            onStateChange={handleConnectorStateChange}
            onComplete={handleConnectorsComplete}
            onBack={handleBack}
          />
        );
      
      case 3:
        const flowAConnector = data.connectors.find(c => c.flowType === 'A');
        return (
          <SchemaSelector
            connector={flowAConnector?.provider || 'CRM'}
            domain={data.domain || 'BIZOPS'}
            industry={data.industry}
            department={data.department}
            onSubmit={handleSchemaSubmit}
            onBack={handleBack}
          />
        );
      
      case 4:
        const connector = data.connectors.find(c => c.flowType === 'A');
        return (
          <AILoader
            jobId={data.creamyJobId || ''}
            connector={connector?.provider || 'CRM'}
            onComplete={handleLoaderComplete}
          />
        );
      
      case 5:
        return (
          <WorkplaceLoading
            onStart={startActivation}
            onReady={handleWorkplaceReady}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IW</span>
              </div>
              <span className="font-semibold text-gray-900">IntegrateWise</span>
            </div>
            <div className="text-sm text-gray-500">
              {user?.email}
            </div>
          </div>
        </div>
      </header>

      {/* Progress bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center gap-2 ${
                  index <= currentStep ? 'text-blue-600' : 'text-gray-400'
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index < currentStep
                      ? 'bg-blue-600 text-white'
                      : index === currentStep
                      ? 'bg-blue-100 text-blue-700 border-2 border-blue-600'
                      : 'bg-gray-100 text-gray-500'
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
                  <div className={`w-8 sm:w-12 h-0.5 mx-2 ${
                    index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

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
