/**
 * Auth Onboarding Microfrontend Types
 * Self-contained types for independence
 */

import type React from "react";

// Auth Types
export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  tenantId: string;
  role: string;
  permissions: string[];
  metadata: UserMetadata;
}

export interface UserMetadata {
  onboardingComplete: boolean;
  domain?: string;
  department?: string;
  useCase?: "personal" | "work" | "business";
  connectors?: Record<string, string>;
  userName?: string;
  userRole?: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials {
  name: string;
  email: string;
  password: string;
}

export interface OAuthProvider {
  id: "google" | "github" | "microsoft" | "slack";
  label: string;
  icon: React.ReactNode;
}

// Onboarding Types
export interface OnboardingStep {
  id: string;
  label: string;
  description: string;
  component: React.ComponentType<OnboardingStepProps>;
  validation?: (data: OnboardingData) => boolean;
}

export interface OnboardingStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
  onBack: () => void;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
}

export interface OnboardingData {
  // Step 1: Welcome / Use Case
  useCase?: "personal" | "work" | "business";

  // Step 2: Profile (Industry, Department, Company Size)
  industry?: string;
  department?: string;
  companySize?: string;

  // Step 3: Goals & Workspace
  goal?: string;
  workspaceName?: string;
  workspaceType?: string;

  // Step 4: Connectors
  connectors: Record<string, string>;

  // Step 5: Profile (User Name)
  userName: string;

  // Step 6: Preferences
  workspacePreference: "WORK" | "PERSONAL" | "BOTH";
  notifications: boolean;

  // Step 7: Complete
  onboardingComplete: boolean;
}

// Auth Provider interface
export interface AuthProviderInterface {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithOAuth: (provider: "google" | "github") => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
  refreshSession: () => Promise<Session | null>;

  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
  clearError: () => void;

  completeOnboarding: (data: OnboardingData) => Promise<void>;
  getOnboardingStatus: () => Promise<{ complete: boolean; data?: OnboardingData }>;
}
