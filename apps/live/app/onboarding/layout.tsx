import { ReactNode } from 'react';
import { Progress } from '@/components/ui/progress';
import { IntegrateWiseLogo } from '@/components/integratewise-logo';

const stages = [
  { num: 1, label: 'Email', path: 'email-verification' },
  { num: 2, label: 'Organization', path: 'organization' },
  { num: 3, label: 'Profile', path: 'profile' },
  { num: 4, label: 'Subscription', path: 'subscription' },
  { num: 5, label: 'Auth Setup', path: 'auth-setup' },
  { num: 6, label: 'Department', path: 'department' },
  { num: 7, label: 'Business Goals', path: 'business-goals' },
  { num: 8, label: 'Integration', path: 'integration' },
  { num: 9, label: 'Schema Discovery', path: 'schema-discovery' },
  { num: 10, label: 'Entity Mapping', path: 'entity-mapping' },
  { num: 11, label: 'Operational Spine', path: 'operational-spine' },
  { num: 12, label: 'Memory & AI', path: 'memory-ai' },
  { num: 13, label: 'Ready', path: 'ready' },
];

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3 mb-8">
            <IntegrateWiseLogo className="h-8 w-8" />
            <h1 className="text-2xl font-bold text-slate-900">IntegrateWise</h1>
          </div>
          
          {/* Progress indicator */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Setting up your workspace</span>
              <span className="text-slate-500">Step indicators</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                style={{ width: '15%' }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto px-6 py-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 mt-12">
        <div className="max-w-4xl mx-auto px-6 py-8 text-center text-sm text-slate-600">
          <p>IntegrateWise © 2024 | Unified Workspace Operating System</p>
        </div>
      </footer>
    </div>
  );
}
