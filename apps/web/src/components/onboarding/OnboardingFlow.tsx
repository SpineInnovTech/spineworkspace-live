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

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router';
import { 
  initializeSpine, 
  completeOnboarding,
  type InitializeSpineRequest,
} from '@/api/workspace';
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
  creamyJobId?: string;
}

const DOMAIN_METADATA_MAP: Record<string, string> = {
  CS: 'CUSTOMER_SUCCESS',
  SALES: 'SALES',
  REVOPS: 'REVOPS',
  PRODUCT: 'PRODUCT_ENGINEERING',
  ENGINEERING: 'PRODUCT_ENGINEERING',
  MARKETING: 'MARKETING',
  FINANCE: 'FINANCE',
  HR: 'BIZOPS',
  OPERATIONS: 'BIZOPS',
  GENERAL: 'BIZOPS',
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
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({ connectors: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setData(prev => ({ ...prev, connectors }));
    setCurrentStep(3);
  }, []);

  // Step 4: Schema - Entity type selection
  const handleSchemaSubmit = useCallback(async (selectedTypes: string[]) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Update connector with selected types
      const updatedConnectors = data.connectors.map(c => ({
        ...c,
        entityTypes: selectedTypes,
      }));
      
      setData(prev => ({ ...prev, connectors: updatedConnectors }));
      
      // Initialize spine with schema
      const initData: InitializeSpineRequest = {
        domain: data.domain as any,
        industry: data.industry,
        department: data.department,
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
  }, [data.domain, data.industry, data.department, data.connectors]);

  // Step 5: AI Loader - Creamy Layer progress
  const handleLoaderComplete = useCallback(() => {
    setCurrentStep(5);
  }, []);

  // Step 6: Workplace Loading - Normalizer progress
  const handleWorkplaceReady = useCallback(async () => {
    setIsLoading(true);
    
    try {
      // Complete onboarding
      await completeOnboarding({
        preferences: {
          name: data.name,
          workspace: data.workspace,
          domain: data.domain,
          industry: data.industry,
          department: data.department,
        },
      });

      if (user) {
        const metadata = {
          onboarding_complete: true,
          domain: DOMAIN_METADATA_MAP[data.domain || 'GENERAL'] || 'BIZOPS',
          userName: data.name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          department: data.department,
        };

        await updateUser(metadata);
        localStorage.setItem(`iw_onboarding_${user.id}`, JSON.stringify(metadata));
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
            domain={data.domain || 'GENERAL'}
            onComplete={handleConnectorsComplete}
            onBack={handleBack}
          />
        );
      
      case 3:
        const flowAConnector = data.connectors.find(c => c.flowType === 'A');
        return (
          <SchemaSelector
            connector={flowAConnector?.provider || 'CRM'}
            domain={data.domain || 'GENERAL'}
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
