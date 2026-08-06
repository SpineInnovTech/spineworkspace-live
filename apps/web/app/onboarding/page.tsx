import { OnboardingContainer } from '@/components/onboarding/onboarding-container';

// Mock Descope auth - replace with actual auth in production
function getDemoUser() {
  return {
    userId: 'user-demo-001',
    tenantId: 'saas-demo',
    name: '',
    email: '',
  };
}

export const metadata = {
  title: 'Onboarding - IntegrateWise',
  description: 'Set up your IntegrateWise workspace',
};

export default function OnboardingPage() {
  const user = getDemoUser();

  return (
    <OnboardingContainer
      userId={user.userId}
      tenantId={user.tenantId}
      initialName={user.name}
      initialEmail={user.email}
    />
  );
}
