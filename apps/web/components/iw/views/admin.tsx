'use client'

import {
  Building2,
  KeyRound,
  Layers,
  Lock,
  Plus,
  ShieldCheck,
  UserCog,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  CardGrid,
  DataTable,
  EntityCard,
  PageHeader,
  Stat,
  StatRow,
  StatusBadge,
} from '@/components/iw/primitives'

/* ------------------------------ Organizations ------------------------------ */

function OrganizationsView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Organizations"
        description="Tenants and organizations provisioned on the platform."
        actions={
          <Button size="sm">
            <Plus data-icon="inline-start" />
            New organization
          </Button>
        }
      />
      <StatRow>
        <Stat label="Organizations" value="4" hint="2 on Enterprise" />
        <Stat label="Tenants" value="7" hint="All healthy" />
        <Stat label="Total users" value="271" delta="+18" trend="up" hint="this month" />
        <Stat label="Membership" value="1:N" hint="one tenant, many users" />
      </StatRow>
      <DataTable
        caption="All organizations"
        columns={[
          { key: 'name', label: 'Organization' },
          { key: 'id', label: 'Tenant ID', className: 'font-mono text-xs' },
          { key: 'tenants', label: 'Tenants' },
          { key: 'users', label: 'Users' },
          { key: 'plan', label: 'Plan' },
          { key: 'status', label: 'Status' },
        ]}
        rows={[
          {
            name: 'SpineWorkspace (Customer Zero)',
            id: 'iw-customer-zero',
            tenants: '3',
            users: '24',
            plan: <Badge variant="outline">Enterprise</Badge>,
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            name: 'Northwind Health',
            id: 'northwind-health',
            tenants: '1',
            users: '142',
            plan: <Badge variant="outline">Enterprise</Badge>,
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            name: 'Acme Logistics',
            id: 'acme-logistics',
            tenants: '2',
            users: '67',
            plan: <Badge variant="outline">Growth</Badge>,
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            name: 'Brightline Finance',
            id: 'brightline-fin',
            tenants: '1',
            users: '38',
            plan: <Badge variant="outline">Growth</Badge>,
            status: <StatusBadge tone="warning">In review</StatusBadge>,
          },
        ]}
      />
    </div>
  )
}

/* ---------------------------------- Users ---------------------------------- */

function UserCell({ name, email }: { name: string; email: string }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-8">
        <AvatarFallback className="text-xs">
          {name
            .split(' ')
            .map((w) => w[0])
            .slice(0, 2)
            .join('')}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="text-sm font-medium">{name}</span>
        <span className="text-xs text-muted-foreground">{email}</span>
      </div>
    </div>
  )
}

function UsersView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Users"
        description="Members across all tenants. Identity is owned by the auth provider; roles map to platform authorities."
        actions={
          <Button size="sm">
            <Plus data-icon="inline-start" />
            Invite user
          </Button>
        }
      />
      <DataTable
        caption="Members"
        columns={[
          { key: 'user', label: 'User' },
          { key: 'role', label: 'Role' },
          { key: 'dept', label: 'Department' },
          { key: 'lastActive', label: 'Last active' },
          { key: 'status', label: 'Status' },
        ]}
        rows={[
          {
            user: <UserCell name="Sam Iyer" email="sam@spineworkspace.com" />,
            role: <Badge>Owner</Badge>,
            dept: 'Leadership',
            lastActive: '2 min ago',
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            user: <UserCell name="Priya Nair" email="priya@spineworkspace.com" />,
            role: <Badge variant="outline">Admin</Badge>,
            dept: 'Engineering',
            lastActive: '14 min ago',
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            user: <UserCell name="Marcus Chen" email="marcus@spineworkspace.com" />,
            role: <Badge variant="outline">Member</Badge>,
            dept: 'Product',
            lastActive: '1 hr ago',
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            user: <UserCell name="Elena Rodriguez" email="elena@spineworkspace.com" />,
            role: <Badge variant="outline">Member</Badge>,
            dept: 'Finance',
            lastActive: '—',
            status: <StatusBadge tone="warning">Invited</StatusBadge>,
          },
          {
            user: <UserCell name="David Okafor" email="david@spineworkspace.com" />,
            role: <Badge variant="outline">Viewer</Badge>,
            dept: 'Sales',
            lastActive: '3 days ago',
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
        ]}
      />
    </div>
  )
}

/* ---------------------------------- Roles ---------------------------------- */

function RolesView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Roles"
        description="Role definitions that bind users to authority sets."
        actions={
          <Button size="sm">
            <Plus data-icon="inline-start" />
            Create role
          </Button>
        }
      />
      <CardGrid>
        <EntityCard
          icon={ShieldCheck}
          title="Owner"
          description="Full control over the organization, billing, and every authority including governance overrides."
          meta="1 member"
          status="System"
          tone="neutral"
          action="View"
        />
        <EntityCard
          icon={UserCog}
          title="Admin"
          description="Manage users, integrations, capabilities, and platform configuration. Cannot change billing owner."
          meta="1 member"
          status="System"
          tone="neutral"
          action="View"
        />
        <EntityCard
          icon={Users}
          title="Member"
          description="Execute capabilities within their department scope. Twin activation subject to governance thresholds."
          meta="2 members"
          status="System"
          tone="neutral"
          action="View"
        />
        <EntityCard
          icon={Lock}
          title="Viewer"
          description="Read-only access to workbenches and dashboards. No capability execution."
          meta="1 member"
          status="System"
          tone="neutral"
          action="View"
        />
        <EntityCard
          icon={Building2}
          title="Finance Approver"
          description="Custom role: PAYMENT_APPROVE and INVOICE_REVIEW authorities for the finance workbench."
          meta="1 member"
          status="Custom"
          tone="positive"
          action="Edit"
        />
        <EntityCard
          icon={Layers}
          title="Integration Manager"
          description="Custom role: INTEGRATION_CONNECT and INTEGRATION_USE for the connector marketplace."
          meta="2 members"
          status="Custom"
          tone="positive"
          action="Edit"
        />
      </CardGrid>
    </div>
  )
}

/* ------------------------------- Permissions ------------------------------- */

const AUTHORITIES = [
  { authority: 'INTEGRATION_CONNECT', description: 'Connect a new provider through the connection hub', owner: 'Admin, Integration Manager', gated: true },
  { authority: 'INTEGRATION_USE', description: 'Execute capabilities against a connected provider', owner: 'Member and above', gated: false },
  { authority: 'CAPABILITY_EXECUTE', description: 'Run a capability through the MCP pool', owner: 'Member and above', gated: false },
  { authority: 'PAYMENT_INITIATE', description: 'Start a payment or transfer from the finance workbench', owner: 'Finance Approver', gated: true },
  { authority: 'PAYMENT_APPROVE', description: 'Approve a pending payment above threshold', owner: 'Owner, Finance Approver', gated: true },
  { authority: 'GOVERNANCE_OVERRIDE', description: 'Override a governance verdict with justification', owner: 'Owner', gated: true },
  { authority: 'MEMORY_WRITE', description: 'Write durable memories to Spine on behalf of a Twin', owner: 'Member and above', gated: false },
]

function PermissionsView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Permissions"
        description="Authority catalog. Every operation is checked against these before execution."
      />
      <DataTable
        caption="Authorities"
        columns={[
          { key: 'authority', label: 'Authority', className: 'font-mono text-xs' },
          { key: 'description', label: 'Description' },
          { key: 'owner', label: 'Granted to' },
          { key: 'gated', label: 'Approval gate' },
        ]}
        rows={AUTHORITIES.map((a) => ({
          authority: a.authority,
          description: <span className="text-muted-foreground">{a.description}</span>,
          owner: a.owner,
          gated: a.gated ? (
            <StatusBadge tone="warning">Required</StatusBadge>
          ) : (
            <StatusBadge tone="neutral">None</StatusBadge>
          ),
        }))}
      />
    </div>
  )
}

/* ---------------------------------- Audit ---------------------------------- */

function AuditView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Audit"
        description="Immutable trail of every authority check and capability execution, recorded to Spine."
      />
      <StatRow>
        <Stat label="Events (24h)" value="1,204" hint="All recorded" />
        <Stat label="Denied" value="9" hint="Blocked at gateway" />
        <Stat label="Pending approval" value="4" hint="Awaiting reviewers" />
        <Stat label="Overrides" value="0" hint="This week" />
      </StatRow>
      <DataTable
        caption="Recent audit events"
        columns={[
          { key: 'time', label: 'Time', className: 'font-mono text-xs' },
          { key: 'actor', label: 'Actor' },
          { key: 'action', label: 'Action' },
          { key: 'target', label: 'Target' },
          { key: 'result', label: 'Result' },
        ]}
        rows={[
          {
            time: '14:32:08',
            actor: 'sam@spineworkspace.com',
            action: <Badge variant="outline" className="font-mono text-xs">INTEGRATION_CONNECT</Badge>,
            target: 'github-primary',
            result: <StatusBadge tone="positive">Allowed</StatusBadge>,
          },
          {
            time: '14:28:41',
            actor: 'hermes-agent',
            action: <Badge variant="outline" className="font-mono text-xs">CAPABILITY_EXECUTE</Badge>,
            target: 'repo.read via GitHub MCP',
            result: <StatusBadge tone="positive">Allowed</StatusBadge>,
          },
          {
            time: '13:55:12',
            actor: 'priya@spineworkspace.com',
            action: <Badge variant="outline" className="font-mono text-xs">ROLE_UPDATE</Badge>,
            target: 'marcus@spineworkspace.com → Member',
            result: <StatusBadge tone="positive">Allowed</StatusBadge>,
          },
          {
            time: '13:12:47',
            actor: 'finance-twin',
            action: <Badge variant="outline" className="font-mono text-xs">PAYMENT_INITIATE</Badge>,
            target: 'Invoice INV-2214',
            result: <StatusBadge tone="warning">Pending approval</StatusBadge>,
          },
          {
            time: '11:40:03',
            actor: 'unknown',
            action: <Badge variant="outline" className="font-mono text-xs">LOGIN_ATTEMPT</Badge>,
            target: 'gateway /auth',
            result: <StatusBadge tone="negative">Denied</StatusBadge>,
          },
        ]}
      />
    </div>
  )
}

/* --------------------------------- Billing --------------------------------- */

function BillingView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Billing" description="Subscription, usage metering, and invoices." />
      <StatRow>
        <Stat label="Current plan" value="Enterprise" hint="Renews Aug 1, 2026" />
        <Stat label="MTD spend" value="$4,218" delta="+8%" trend="up" hint="vs last cycle" />
        <Stat label="AI tokens" value="41.2M" hint="of 60M included" />
        <Stat label="Seats" value="24 / 30" hint="6 available" />
      </StatRow>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Usage this cycle</CardTitle>
            <CardDescription>Metered against plan limits.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {[
              { label: 'Capability executions', used: '182k / 250k', pct: 73 },
              { label: 'AI model tokens', used: '41.2M / 60M', pct: 69 },
              { label: 'Connector API calls', used: '96k / 100k', pct: 96 },
              { label: 'Memory storage', used: '18 GB / 50 GB', pct: 36 },
            ].map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span>{row.label}</span>
                  <span className="text-muted-foreground tabular-nums">{row.used}</span>
                </div>
                <Progress value={row.pct} aria-label={row.label} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent invoices</CardTitle>
            <CardDescription>Billing history for this organization.</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              caption="Invoices"
              columns={[
                { key: 'id', label: 'Invoice', className: 'font-mono text-xs' },
                { key: 'period', label: 'Period' },
                { key: 'amount', label: 'Amount' },
                { key: 'status', label: 'Status' },
              ]}
              rows={[
                { id: 'INV-2214', period: 'Jun 2026', amount: '$5,840', status: <StatusBadge tone="positive">Paid</StatusBadge> },
                { id: 'INV-2160', period: 'May 2026', amount: '$5,420', status: <StatusBadge tone="positive">Paid</StatusBadge> },
                { id: 'INV-2101', period: 'Apr 2026', amount: '$4,980', status: <StatusBadge tone="positive">Paid</StatusBadge> },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

/* ------------------------------- Deployments ------------------------------- */

function DeploymentsView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Deployments"
        description="Service deployments across the gateway, web app, and MCP connector fleet."
      />
      <DataTable
        caption="Deployments"
        columns={[
          { key: 'service', label: 'Service' },
          { key: 'env', label: 'Environment' },
          { key: 'version', label: 'Version', className: 'font-mono text-xs' },
          { key: 'deployed', label: 'Deployed' },
          { key: 'status', label: 'Status' },
        ]}
        rows={[
          {
            service: 'apps/web',
            env: <Badge variant="outline">Production</Badge>,
            version: 'v4.6.2',
            deployed: '2 hours ago',
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            service: 'services/gateway',
            env: <Badge variant="outline">Production</Badge>,
            version: 'v4.6.0',
            deployed: '1 day ago',
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            service: 'services/mcp-connector',
            env: <Badge variant="outline">Production</Badge>,
            version: 'v4.5.9',
            deployed: '2 days ago',
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            service: 'apps/web',
            env: <Badge variant="outline">Preview</Badge>,
            version: 'v4.7.0-rc.1',
            deployed: '20 min ago',
            status: <StatusBadge tone="warning">Building</StatusBadge>,
          },
          {
            service: 'services/gateway',
            env: <Badge variant="outline">Staging</Badge>,
            version: 'v4.7.0-rc.1',
            deployed: '35 min ago',
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
        ]}
      />
    </div>
  )
}

/* -------------------------------- API Keys --------------------------------- */

function ApiKeysView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="API Keys"
        description="Programmatic access credentials for the gateway and services. Secrets are shown once at creation."
        actions={
          <Button size="sm">
            <KeyRound data-icon="inline-start" />
            Create key
          </Button>
        }
      />
      <DataTable
        caption="API keys"
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'prefix', label: 'Key', className: 'font-mono text-xs' },
          { key: 'scope', label: 'Scope' },
          { key: 'lastUsed', label: 'Last used' },
          { key: 'status', label: 'Status' },
        ]}
        rows={[
          {
            name: 'Gateway production',
            prefix: 'iw_live_4f8a...',
            scope: <Badge variant="outline" className="font-mono text-xs">full-access</Badge>,
            lastUsed: '2 min ago',
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            name: 'MCP connector service',
            prefix: 'iw_live_9c1d...',
            scope: <Badge variant="outline" className="font-mono text-xs">capabilities:execute</Badge>,
            lastUsed: '14 min ago',
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            name: 'CI deploy key',
            prefix: 'iw_live_2e7b...',
            scope: <Badge variant="outline" className="font-mono text-xs">deploy:write</Badge>,
            lastUsed: '3 days ago',
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            name: 'Legacy staging key',
            prefix: 'iw_test_8d3f...',
            scope: <Badge variant="outline" className="font-mono text-xs">read-only</Badge>,
            lastUsed: '42 days ago',
            status: <StatusBadge tone="negative">Expired</StatusBadge>,
          },
        ]}
      />
    </div>
  )
}

/* --------------------------------- Security -------------------------------- */

const SECURITY_CONTROLS = [
  { label: 'Require SSO for all members', description: 'Members must authenticate through the identity provider (OIDC).', enabled: true },
  { label: 'Enforce MFA', description: 'Multi-factor authentication required at every login.', enabled: true },
  { label: 'Conservative governance mode', description: 'Stricter approval gates for healthcare and finance data.', enabled: true },
  { label: 'Session timeout (30 min)', description: 'Idle sessions are terminated automatically.', enabled: false },
  { label: 'IP allowlist', description: 'Restrict gateway access to approved network ranges.', enabled: false },
]

function SecurityView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Security"
        description="Authentication policy, governance mode, and access controls."
      />
      <StatRow>
        <Stat label="Security score" value="92/100" hint="2 recommendations open" />
        <Stat label="Active sessions" value="18" hint="Across 5 users" />
        <Stat label="Failed logins (24h)" value="3" hint="All blocked at gateway" />
        <Stat label="Credentials stored" value="0" hint="Temporary in-memory only" />
      </StatRow>
      <Card>
        <CardHeader>
          <CardTitle>Policies</CardTitle>
          <CardDescription>Changes take effect immediately for all tenants.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {SECURITY_CONTROLS.map((control) => (
            <div key={control.label} className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{control.label}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  {control.description}
                </span>
              </div>
              <Switch defaultChecked={control.enabled} aria-label={control.label} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function AdminHubView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Admin"
        description="Workspace administration hub — organizations, access, billing, and platform controls."
      />
      <CardGrid columns={3}>
        <EntityCard title="Organizations" description="Tenants and org provisioning" meta="4 orgs" />
        <EntityCard title="Users & roles" description="Members, RBAC, permissions" meta="271 users" />
        <EntityCard title="Billing & paywall" description="Plans, entitlements, spend" meta="Enterprise" />
      </CardGrid>
    </div>
  )
}

function PaywallView() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Paywall"
        description="Entitlements, plan limits, and upgrade paths for this workspace."
      />
      <StatRow>
        <Stat label="Current plan" value="Enterprise" hint="Customer Zero" />
        <Stat label="Seats" value="24 / 50" hint="CS workspace" />
        <Stat label="Connector cap" value="Unlimited" hint="Policy-backed" />
        <Stat label="Twin actions" value="128 / day" hint="rolling 24h" />
      </StatRow>
      <DataTable
        caption="Feature gates"
        columns={[
          { key: 'feature', label: 'Feature' },
          { key: 'status', label: 'Status' },
          { key: 'limit', label: 'Limit' },
        ]}
        rows={[
          {
            feature: 'Domain Work modules',
            status: <StatusBadge tone="positive">Included</StatusBadge>,
            limit: 'All SSOT views',
          },
          {
            feature: 'MCP Pool',
            status: <StatusBadge tone="positive">Included</StatusBadge>,
            limit: 'Org-wide',
          },
          {
            feature: 'Advanced governance',
            status: <StatusBadge tone="positive">Included</StatusBadge>,
            limit: 'HITL + audit',
          },
        ]}
      />
    </div>
  )
}

export const ADMIN_VIEWS = {
  organizations: OrganizationsView,
  users: UsersView,
  roles: RolesView,
  permissions: PermissionsView,
  audit: AuditView,
  billing: BillingView,
  deployments: DeploymentsView,
  'api-keys': ApiKeysView,
  security: SecurityView,
  admin: AdminHubView,
  paywall: PaywallView,
}
