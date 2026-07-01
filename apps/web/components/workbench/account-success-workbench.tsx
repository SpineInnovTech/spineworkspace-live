'use client';

import React, { Suspense } from 'react';
import { AccountSuccessShell } from '@integratewise/domain-shells';

export function AccountSuccessWorkbench() {
  return (
    <Suspense fallback={<WorkbenchLoading />}>
      <AccountSuccessShell />
    </Suspense>
  );
}

// Loading fallback
function WorkbenchLoading() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-lg bg-primary/20 mx-auto flex items-center justify-center animate-pulse">
          <span className="text-lg font-bold text-primary">∞</span>
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground">Initializing Workbench</h1>
          <p className="text-sm text-muted-foreground mt-1">Loading Account Success context...</p>
        </div>
      </div>
    </div>
  );
}

export default AccountSuccessWorkbench;
