import { CapabilityDashboard } from '../components/capability-shell/capability-dashboard';
import { useAuth } from '../hooks/useAuth';

/**
 * CapabilitiesPage - Main interface for discovering and invoking capabilities
 * Provides role-filtered capability discovery and execution dashboard
 */
export function CapabilitiesPage() {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="w-full h-full overflow-auto">
      <CapabilityDashboard
        userRole={user.role}
        userId={user.id}
        onCapabilityInvoke={(capability) => {
          console.log('[v0] Capability invoked:', capability);
        }}
      />
    </div>
  );
}
