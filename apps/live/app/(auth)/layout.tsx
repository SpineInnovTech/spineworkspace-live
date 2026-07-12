import { ReactNode } from 'react';
import { IntegrateWiseLogo } from '@/components/integratewise-logo';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 flex-col items-center justify-center p-12">
        <div className="max-w-md text-center">
          <div className="flex justify-center mb-8">
            <IntegrateWiseLogo className="h-16 w-16" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">IntegrateWise</h1>
          <p className="text-blue-100 text-lg mb-8">
            Unified operational workspace for your entire business. One login, infinite possibilities.
          </p>
          
          <div className="space-y-4 text-left text-blue-100">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold">✓</span>
              </div>
              <div>
                <div className="font-semibold text-white">Connected Data</div>
                <div className="text-sm">All your systems in one place</div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold">✓</span>
              </div>
              <div>
                <div className="font-semibold text-white">AI-Powered Insights</div>
                <div className="text-sm">Intelligent automation at scale</div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold">✓</span>
              </div>
              <div>
                <div className="font-semibold text-white">Role-Based Workspaces</div>
                <div className="text-sm">Custom experiences for every team</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}
