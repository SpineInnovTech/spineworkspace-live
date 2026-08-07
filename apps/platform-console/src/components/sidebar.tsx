'use client';

import { useState } from 'react';
import Link from 'next/link';

interface NavSection {
  label: string;
  items: Array<{ label: string; href: string; icon: string }>;
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/', icon: '📊' },
      { label: 'Status', href: '/status', icon: '🔔' },
      { label: 'Alerts', href: '/alerts', icon: '⚠️' },
    ],
  },
  {
    label: 'Organizations',
    items: [
      { label: 'Organizations', href: '/organizations', icon: '🏢' },
      { label: 'Workspaces', href: '/workspaces', icon: '📁' },
      { label: 'Tenant Provisioning', href: '/provisioning', icon: '⚙️' },
    ],
  },
  {
    label: 'Identity & Access',
    items: [
      { label: 'Users', href: '/users', icon: '👥' },
      { label: 'Teams', href: '/teams', icon: '👫' },
      { label: 'Roles & Permissions', href: '/roles', icon: '🔐' },
      { label: 'Service Accounts', href: '/service-accounts', icon: '🤖' },
    ],
  },
  {
    label: 'Integration Control',
    items: [
      { label: 'Connector Registry', href: '/connectors', icon: '🔗' },
      { label: 'Connection Instances', href: '/connections', icon: '📡' },
      { label: 'Integration Manager', href: '/integrations', icon: '⚡' },
      { label: 'Credentials & Secrets', href: '/secrets', icon: '🔑' },
      { label: 'Webhooks', href: '/webhooks', icon: '🪝' },
    ],
  },
  {
    label: 'Capability Management',
    items: [
      { label: 'Capability Catalog', href: '/capabilities', icon: '🎯' },
      { label: 'Provider Coverage', href: '/coverage', icon: '📋' },
      { label: 'Tools & Actions', href: '/tools', icon: '🛠️' },
    ],
  },
  {
    label: 'MCP Management',
    items: [
      { label: 'MCP Servers', href: '/mcp-servers', icon: '🌐' },
      { label: 'MCP Registry', href: '/mcp-registry', icon: '📚' },
      { label: 'Tool Exposure', href: '/tool-exposure', icon: '📤' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { label: 'Model Providers', href: '/model-providers', icon: '🧠' },
      { label: 'Model Registry', href: '/models', icon: '🤖' },
      { label: 'Agents', href: '/agents', icon: '🦾' },
      { label: 'Prompt Registry', href: '/prompts', icon: '📝' },
    ],
  },
  {
    label: 'Automation & Runtime',
    items: [
      { label: 'Automations', href: '/automations', icon: '⚡' },
      { label: 'Pipelines', href: '/pipelines', icon: '🔄' },
      { label: 'Jobs & Schedules', href: '/jobs', icon: '📅' },
      { label: 'Execution Policies', href: '/policies', icon: '📜' },
    ],
  },
  {
    label: 'Configuration',
    items: [
      { label: 'Config Manager', href: '/config', icon: '⚙️' },
      { label: 'Environment Variables', href: '/env-vars', icon: '🔧' },
      { label: 'Feature Flags', href: '/flags', icon: '🚩' },
      { label: 'Schema Registry', href: '/schemas', icon: '📊' },
    ],
  },
  {
    label: 'Deployments',
    items: [
      { label: 'Applications', href: '/applications', icon: '📦' },
      { label: 'Releases', href: '/releases', icon: '🎯' },
      { label: 'Environments', href: '/deploy-envs', icon: '🌍' },
      { label: 'Rollbacks', href: '/rollbacks', icon: '↩️' },
    ],
  },
  {
    label: 'Governance',
    items: [
      { label: 'Approval Policies', href: '/approvals', icon: '✅' },
      { label: 'Data Policies', href: '/data-policies', icon: '📋' },
      { label: 'Compliance', href: '/compliance', icon: '🛡️' },
      { label: 'Audit Logs', href: '/audit', icon: '📜' },
    ],
  },
  {
    label: 'Observability',
    items: [
      { label: 'Platform Health', href: '/health', icon: '❤️' },
      { label: 'Logs & Traces', href: '/logs', icon: '📋' },
      { label: 'Metrics', href: '/metrics', icon: '📈' },
      { label: 'Incidents', href: '/incidents', icon: '🚨' },
    ],
  },
  {
    label: 'Commercial',
    items: [
      { label: 'Plans & Billing', href: '/billing', icon: '💳' },
      { label: 'Usage Metering', href: '/usage', icon: '📊' },
      { label: 'Entitlements', href: '/entitlements', icon: '🎁' },
    ],
  },
  {
    label: 'System Administration',
    items: [
      { label: 'Platform Settings', href: '/settings', icon: '⚙️' },
      { label: 'Regions & Residency', href: '/regions', icon: '🌐' },
      { label: 'Maintenance', href: '/maintenance', icon: '🔧' },
    ],
  },
];

export function Sidebar() {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['Overview', 'Organizations', 'Identity & Access', 'Integration Control'])
  );

  const toggleSection = (label: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(label)) {
      newExpanded.delete(label);
    } else {
      newExpanded.add(label);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <aside className="w-64 bg-[var(--iw-surface-default)] border-r border-[var(--iw-border-default)] overflow-y-auto h-screen flex flex-col">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-[var(--iw-border-subtle)]">
        <h2 className="text-sm font-bold text-[var(--iw-text-strong)] uppercase tracking-wider">
          Platform Console
        </h2>
        <p className="text-xs text-[var(--iw-text-muted)] mt-1">Admin Control Plane</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="space-y-1">
            <button
              onClick={() => toggleSection(section.label)}
              className="w-full text-left px-3 py-2 text-xs font-semibold text-[var(--iw-text-muted)] hover:text-[var(--iw-text-default)] uppercase tracking-wider transition-colors flex items-center justify-between"
            >
              <span>{section.label}</span>
              <span className="text-xs">{expandedSections.has(section.label) ? '−' : '+'}</span>
            </button>
            {expandedSections.has(section.label) && (
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-4 py-2 text-sm text-[var(--iw-text-muted)] hover:text-[var(--iw-text-default)] hover:bg-[var(--iw-surface-subtle)] rounded transition-colors flex items-center gap-2"
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[var(--iw-border-subtle)] space-y-2">
        <p className="text-xs text-[var(--iw-text-faint)]">v1.0.0</p>
        <a
          href="#"
          className="text-xs text-[var(--iw-status-info)] hover:text-[var(--iw-primary)] transition-colors"
        >
          Help & Support
        </a>
      </div>
    </aside>
  );
}
