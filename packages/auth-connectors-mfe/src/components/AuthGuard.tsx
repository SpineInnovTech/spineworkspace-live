/**
 * Auth Guard Component - Protects routes requiring authentication
 */

'use client';

import React, { useEffect } from 'react';
import { useAuthConnectors } from './AuthConnectorsProvider';
import { AuthConnectorsShell } from './AuthConnectorsShell';
import { iwTokens, cssVars } from '../lib/design-tokens';

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  mode?: 'auth' | 'connectors' | 'onboarding' | 'full';
  onAuthSuccess?: (user: any) => void;
}

export function AuthGuard({
  children,
  fallback,
  mode = 'full',
  onAuthSuccess,
}: AuthGuardProps) {
  const { user, loading } = useAuthConnectors();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          background: cssVars.background,
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            border: `3px solid ${cssVars.border}`,
            borderTopColor: cssVars.primary,
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) {
    return fallback || (
      <AuthConnectorsShell mode={mode} onAuthSuccess={onAuthSuccess} />
    );
  }

  return <>{children}</>;
}

// Hook version for programmatic use
export function useAuthGuard() {
  const { user, loading, signIn, signOut } = useAuthConnectors();

  return {
    user,
    loading,
    isAuthenticated: !!user,
    signIn,
    signOut,
  };
}