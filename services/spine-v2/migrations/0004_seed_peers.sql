-- Migration: 0004_seed_peers
-- Seeds the 9 foundational peers for tenant integratewise
-- Idempotent: INSERT OR IGNORE

INSERT OR IGNORE INTO entities (id, tenant_id, entity_type, name, display_name, email, workspace) VALUES
  ('tenant-integratewise',  'integratewise', 'org',      'integratewise',  'IntegrateWise',        'ops@integratewise.ai',    'governance'),
  ('user-nirmal-prince',    'integratewise', 'user',     'nirmal-prince',  'Nirmal Prince',        'nirmal@integratewise.ai', 'governance'),
  ('agent-hermes',          'integratewise', 'agent',    'hermes',         'Hermes Orchestrator',  'hermes@integratewise.ai', 'governance'),
  ('agent-twin',            'integratewise', 'agent',    'twin',           'Twin Reasoning Agent', NULL,                      'governance'),
  ('fn-revenue-ops',        'integratewise', 'function', 'revenue-ops',    'Revenue Ops',          NULL,                      'revenue'),
  ('fn-product-ops',        'integratewise', 'function', 'product-ops',    'Product Ops',          NULL,                      'product'),
  ('fn-growth-ops',         'integratewise', 'function', 'growth-ops',     'Growth Ops',           NULL,                      'growth'),
  ('fn-governance-ops',     'integratewise', 'function', 'governance-ops', 'Governance Ops',       NULL,                      'governance'),
  ('fn-delivery-ops',       'integratewise', 'function', 'delivery-ops',   'Delivery Ops',         NULL,                      'ops');
