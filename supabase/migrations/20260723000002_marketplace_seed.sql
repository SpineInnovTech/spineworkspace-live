-- ============================================================================
-- Seed: Customer Zero tenant, 23-tool connector registry,
--        IW-Spine-Network + IW-Continuity-Bridge marketplace apps
-- ============================================================================

-- Customer Zero tenant
insert into public.spine_tenants (slug, name, industry, settings)
values ('iw-customer-zero', 'IntegrateWise (Customer Zero)', 'SaaS / Technology',
        '{"customerZero": true, "cms": {"publicRoutes": ["blog","docs","changelog","portfolio","marketing"]}}'::jsonb)
on conflict (slug) do nothing;

-- --------------------------------------------------------------------------
-- Connector registry: 20 operational + 3 cognitive = 23 tools
-- --------------------------------------------------------------------------
insert into public.spine_connector_registry (id, name, category, auth_type, description, icon, mcp_tools) values
  ('integratewise.github',          'GitHub',           'operational', 'oauth',   'Repos, issues, PRs, and engineering activity into the Spine.',        'github',     '["repo.read","issues.read","pulls.read","activity.stream"]'),
  ('integratewise.notion',          'Notion',           'operational', 'oauth',   'Pages and databases as knowledge continuity.',                        'notion',     '["pages.read","databases.read","search"]'),
  ('integratewise.slack',           'Slack',            'operational', 'oauth',   'Conversations and decisions captured as signals.',                    'slack',      '["channels.read","messages.read","signals.emit"]'),
  ('integratewise.salesforce',      'Salesforce',       'operational', 'oauth',   'Accounts, opportunities, and pipeline truth.',                        'salesforce', '["accounts.read","opportunities.read","contacts.read"]'),
  ('integratewise.hubspot',         'HubSpot',          'operational', 'oauth',   'CRM contacts, companies, and deals.',                                 'hubspot',    '["contacts.read","companies.read","deals.read"]'),
  ('integratewise.jira',            'Jira',             'operational', 'oauth',   'Issues, sprints, and delivery signals.',                              'jira',       '["issues.read","sprints.read","boards.read"]'),
  ('integratewise.confluence',      'Confluence',       'operational', 'oauth',   'Team documentation into knowledge continuity.',                       'confluence', '["pages.read","spaces.read","search"]'),
  ('integratewise.coda',            'Coda',             'operational', 'api_key', 'Docs and tables as living knowledge.',                                'coda',       '["docs.read","tables.read"]'),
  ('integratewise.google-calendar', 'Google Calendar',  'operational', 'oauth',   'Meetings and commitments as time signals.',                           'gcal',       '["events.read","availability.read"]'),
  ('integratewise.google-drive',    'Google Drive',     'operational', 'oauth',   'Files and folders into document continuity.',                         'gdrive',     '["files.read","search"]'),
  ('integratewise.asana',           'Asana',            'operational', 'oauth',   'Tasks and projects into work continuity.',                            'asana',      '["tasks.read","projects.read"]'),
  ('integratewise.monday',          'Monday.com',       'operational', 'oauth',   'Boards and items into work continuity.',                              'monday',     '["boards.read","items.read"]'),
  ('integratewise.zendesk',         'Zendesk',          'operational', 'oauth',   'Tickets and CSAT into service continuity.',                           'zendesk',    '["tickets.read","satisfaction.read"]'),
  ('integratewise.intercom',        'Intercom',         'operational', 'oauth',   'Conversations and customer health signals.',                          'intercom',   '["conversations.read","contacts.read"]'),
  ('integratewise.stripe',          'Stripe',           'operational', 'api_key', 'Revenue, subscriptions, and billing truth.',                          'stripe',     '["customers.read","subscriptions.read","invoices.read"]'),
  ('integratewise.snowflake',       'Snowflake',        'operational', 'api_key', 'Warehouse data into analytical continuity.',                          'snowflake',  '["query.read","schema.read"]'),
  ('integratewise.bigquery',        'BigQuery',         'operational', 'oauth',   'Analytics datasets into the Spine.',                                  'bigquery',   '["query.read","datasets.read"]'),
  ('integratewise.postgres',        'PostgreSQL',       'operational', 'api_key', 'Operational databases as data continuity.',                           'postgres',   '["query.read","schema.read"]'),
  ('integratewise.mysql',           'MySQL',            'operational', 'api_key', 'Operational databases as data continuity.',                           'mysql',      '["query.read","schema.read"]'),
  ('integratewise.gitlab',          'GitLab',           'operational', 'oauth',   'Repos, MRs, and pipelines into engineering continuity.',              'gitlab',     '["repo.read","mrs.read","pipelines.read"]'),
  ('integratewise.openai',          'OpenAI',           'cognitive',   'api_key', 'Reasoning and synthesis provider (behind model gateway).',            'openai',     '["reason","synthesize","embed"]'),
  ('integratewise.anthropic',       'Anthropic',        'cognitive',   'api_key', 'Reasoning provider (behind model gateway).',                          'anthropic',  '["reason","synthesize"]'),
  ('integratewise.perplexity',      'Perplexity',       'cognitive',   'api_key', 'Live research and search synthesis provider.',                        'perplexity', '["search","research"]')
on conflict (id) do nothing;

-- --------------------------------------------------------------------------
-- Marketplace apps
-- --------------------------------------------------------------------------
insert into public.spine_marketplace_apps (id, name, kind, version, description, icon, tools, manifest, onboarding_trigger, published, published_at)
values
(
  'iw-spine-network',
  'IW Spine Network',
  'plugin',
  '1.0.0',
  'The IntegrateWise activation plugin. Installs the full 23-tool continuity network — 20 operational connectors and 3 cognitive providers — and onboards your team into a governed workspace with Digital Memory.',
  'spine',
  (select coalesce(jsonb_agg(id order by id), '[]'::jsonb) from public.spine_connector_registry),
  '{
    "publisher": "IntegrateWise",
    "categories": ["continuity", "activation"],
    "capabilities": ["spine.activate", "workspace.onboard", "connector.bulk-activate", "memory.bootstrap"],
    "triggers": [{"event": "app.installed", "action": "onboarding.start"}],
    "governance": {"requiresApproval": false, "auditActions": true},
    "ownership": {"credentials": "provider", "metadata": "integratewise", "routing": "mcp-pool"}
  }'::jsonb,
  true,
  true,
  now()
),
(
  'iw-continuity-bridge',
  'IW Continuity Bridge',
  'plugin',
  '1.0.0',
  'Bridge external agents and tools into the Spine via MCP. Agent-to-agent communication, tool communication, and governed data sharing — memory that survives models, providers, and sessions.',
  'bridge',
  '["integratewise.openai","integratewise.anthropic","integratewise.perplexity"]'::jsonb,
  '{
    "publisher": "IntegrateWise",
    "categories": ["continuity", "mcp", "agents"],
    "capabilities": ["mcp.serve", "agent.bridge", "memory.share", "twin.ground"],
    "triggers": [{"event": "app.installed", "action": "onboarding.start"}],
    "governance": {"requiresApproval": true, "auditActions": true},
    "ownership": {"credentials": "provider", "metadata": "integratewise", "routing": "mcp-pool"}
  }'::jsonb,
  true,
  true,
  now()
)
on conflict (id) do nothing;
