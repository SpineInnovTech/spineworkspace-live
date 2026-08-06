'use client';

import { useEffect, useState } from 'react';
import { WorkViewScaffold } from '@/components/work/work-view-scaffold';
import { getDataProvider } from '@/lib/data';
import { resolveWorkView, type ResolvedWorkView } from '@/lib/work/router';
import type { WorkContext } from '@/lib/work/router';

// Mock demo user - replace with actual Descope auth
function getDemoUser() {
  return {
    userId: 'user-demo-001',
    tenantId: 'saas-demo',
  };
}

// Placeholder section components
const SECTION_COMPONENTS: Record<string, React.ReactNode> = {
  'company-overview': <div className="text-sm text-muted-foreground">Company metrics coming soon...</div>,
  'priorities': <div className="text-sm text-muted-foreground">Strategic priorities coming soon...</div>,
  'revenue': <div className="text-sm text-muted-foreground">Revenue dashboard coming soon...</div>,
  'pipeline': <div className="text-sm text-muted-foreground">Sales pipeline coming soon...</div>,
  'agent-activity': <div className="text-sm text-muted-foreground">Agent activity coming soon...</div>,
  'accounts': <div className="text-sm text-muted-foreground">Accounts coming soon...</div>,
  'contacts': <div className="text-sm text-muted-foreground">Contacts coming soon...</div>,
  'opportunities': <div className="text-sm text-muted-foreground">Opportunities coming soon...</div>,
  'activities': <div className="text-sm text-muted-foreground">Activities coming soon...</div>,
  'playbooks': <div className="text-sm text-muted-foreground">Sales playbooks coming soon...</div>,
  'forecast': <div className="text-sm text-muted-foreground">Forecast coming soon...</div>,
  'team-performance': <div className="text-sm text-muted-foreground">Team performance coming soon...</div>,
  'deal-risk': <div className="text-sm text-muted-foreground">Deal risk coming soon...</div>,
  'portfolio': <div className="text-sm text-muted-foreground">Customer portfolio coming soon...</div>,
  'account-360': <div className="text-sm text-muted-foreground">Account 360 coming soon...</div>,
  'health': <div className="text-sm text-muted-foreground">Customer health coming soon...</div>,
  'renewals': <div className="text-sm text-muted-foreground">Renewals coming soon...</div>,
  'qbrs': <div className="text-sm text-muted-foreground">QBRs coming soon...</div>,
  'campaigns': <div className="text-sm text-muted-foreground">Campaigns coming soon...</div>,
  'content': <div className="text-sm text-muted-foreground">Content coming soon...</div>,
  'calendar': <div className="text-sm text-muted-foreground">Calendar coming soon...</div>,
  'analytics': <div className="text-sm text-muted-foreground">Analytics coming soon...</div>,
  'launches': <div className="text-sm text-muted-foreground">Product launches coming soon...</div>,
  'expenses': <div className="text-sm text-muted-foreground">Expenses coming soon...</div>,
  'subscriptions': <div className="text-sm text-muted-foreground">Subscriptions coming soon...</div>,
  'costs': <div className="text-sm text-muted-foreground">Infrastructure costs coming soon...</div>,
  'queues': <div className="text-sm text-muted-foreground">Queues coming soon...</div>,
  'tasks': <div className="text-sm text-muted-foreground">Tasks coming soon...</div>,
  'approvals': <div className="text-sm text-muted-foreground">Approvals coming soon...</div>,
  'incidents': <div className="text-sm text-muted-foreground">Incidents coming soon...</div>,
  'deployments': <div className="text-sm text-muted-foreground">Deployments coming soon...</div>,
  'roadmap': <div className="text-sm text-muted-foreground">Roadmap coming soon...</div>,
  'feedback': <div className="text-sm text-muted-foreground">Feedback coming soon...</div>,
  'releases': <div className="text-sm text-muted-foreground">Releases coming soon...</div>,
  'decisions': <div className="text-sm text-muted-foreground">Decisions coming soon...</div>,
  'connections': <div className="text-sm text-muted-foreground">Connections coming soon...</div>,
  'capabilities': <div className="text-sm text-muted-foreground">Capabilities coming soon...</div>,
  'runs': <div className="text-sm text-muted-foreground">Job runs coming soon...</div>,
  'logs': <div className="text-sm text-muted-foreground">Logs coming soon...</div>,
  'organizations': <div className="text-sm text-muted-foreground">Organizations coming soon...</div>,
  'users': <div className="text-sm text-muted-foreground">Users coming soon...</div>,
  'roles': <div className="text-sm text-muted-foreground">Roles & permissions coming soon...</div>,
  'plugins': <div className="text-sm text-muted-foreground">Plugins coming soon...</div>,
  'audit': <div className="text-sm text-muted-foreground">Audit log coming soon...</div>,
};

export default function WorkPage() {
  const [view, setView] = useState<ResolvedWorkView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadWorkView() {
      try {
        const user = getDemoUser();
        const provider = getDataProvider();

        // Get user profile
        const profile = await provider.profiles.get(user.userId);
        if (!profile) {
          setError('User profile not found. Please complete onboarding.');
          setLoading(false);
          return;
        }

        // Get tenant
        const tenant = await provider.tenants.get(user.tenantId);
        if (!tenant) {
          setError('Tenant not found.');
          setLoading(false);
          return;
        }

        // Get permissions for role
        const roleDefinition = await provider.roleDefinitions.getByKey(profile.role);
        let permissions = [];
        if (roleDefinition) {
          permissions = await provider.rolePermissions.getPermissionsForRole(roleDefinition.id);
        }

        // Get available capabilities
        const capabilities = await provider.capabilities.listAvailable(user.tenantId);

        // Get installed plugins
        const plugins = await provider.plugins.listByTenant(user.tenantId);
        const installedPlugins = plugins.filter(p => p.installed).map(p => p.slug);

        // Build work context
        const context: WorkContext = {
          profile,
          permissions,
          installedPlugins,
          availableCapabilities: capabilities,
          environment: tenant.environment,
        };

        // Resolve view
        const resolvedView = await resolveWorkView(context);
        setView(resolvedView);
      } catch (err) {
        console.error('[v0] Error loading work view:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    loadWorkView();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg font-semibold text-foreground mb-2">Loading workspace...</div>
          <div className="text-sm text-muted-foreground">Setting up your personalized view</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-lg font-semibold text-destructive mb-2">Error</div>
          <div className="text-sm text-muted-foreground mb-4">{error}</div>
          <a href="/onboarding" className="text-primary hover:underline text-sm font-medium">
            Complete onboarding
          </a>
        </div>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg font-semibold text-foreground mb-2">No view available</div>
          <div className="text-sm text-muted-foreground">Unable to load workspace</div>
        </div>
      </div>
    );
  }

  return <WorkViewScaffold view={view} sections={SECTION_COMPONENTS} />;
}
