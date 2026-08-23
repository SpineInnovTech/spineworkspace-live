/**
 * Auth Onboarding Microfrontend - Main Export
 * Separate invokable surface: Login / Signup / Onboarding
 */

// Design Tokens (single source of truth)
export { iwTokens, cssVars, type IWTokens } from "./lib/design-tokens";

// Types
export type {
  AuthState,
  User,
  UserMetadata,
  Session,
  LoginCredentials,
  SignUpCredentials,
  OAuthProvider,
  OnboardingStep,
  OnboardingStepProps,
  OnboardingData,
  AuthProviderInterface,
} from "./types";

// Components
export { LoginForm } from "./components/LoginForm";
export { SignUpForm } from "./components/SignUpForm";
export { OAuthButtons } from "./components/OAuthButtons";
export { OnboardingFlow } from "./components/OnboardingFlow";
export { AuthGuard } from "./components/AuthGuard";
export { AuthOnboardingProvider } from "./components/AuthOnboardingProvider";

// Step Components
export { WelcomeStep } from "./components/steps/WelcomeStep";
export { ProfileStep } from "./components/steps/ProfileStep";
export { GoalsStep } from "./components/steps/GoalsStep";
export { ConnectorsStep } from "./components/steps/ConnectorsStep";

// Hooks
export { useAuth } from "./hooks/useAuth";
export { useOnboarding } from "./hooks/useOnboarding";
