-- Generated from infrastructure/config/connectors/catalog.yaml
-- Run against Neon fortress DB: psql "$FORTRESS_DATABASE_URL" -f seed-connector-catalog.sql

BEGIN;

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('salesforce', 'salesforce', 'crm', 'oauth2', '["Account","Contact","Opportunity","Activity","Task","Event","Lead","Incident","Quote"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('hubspot', 'hubspot', 'crm', 'api_key', '["Contact","Company","Deal","Ticket","Task","Note"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('pipedrive', 'pipedrive', 'crm', 'api_key', '["Deal","Person","Organization","Activity","Stage"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('zoho-crm', 'zoho', 'crm', 'oauth2', '["Lead","Account","Deal","Contact","Activity"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('zendesk', 'zendesk', 'support', 'api_key', '["Ticket","User","Organization","Group","Status"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('intercom', 'intercom', 'support', 'api_key', '["Conversation","Contact","Company","Message"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('freshdesk', 'freshdesk', 'support', 'api_key', '["Ticket","Contact","Company","Agent"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('slack', 'slack', 'communication', 'oauth2', '["Channel","Message","User","Conversation"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('microsoft-teams', 'microsoft', 'communication', 'oauth2', '["Team","Channel","Message","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('gmail', 'google', 'communication', 'oauth2', '["Message","Thread","Label","Draft"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('notion', 'notion', 'productivity', 'api_key', '["Database","Page","Block","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('asana', 'asana', 'productivity', 'oauth2', '["Project","Task","Team","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('monday', 'monday', 'productivity', 'api_key', '["Board","Item","Update","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('trello', 'trello', 'productivity', 'oauth2', '["Board","List","Card","Member"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('github', 'github', 'development', 'oauth2', '["Repository","Issue","PullRequest","Commit","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('gitlab', 'gitlab', 'development', 'oauth2', '["Project","Issue","MergeRequest","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('bitbucket', 'bitbucket', 'development', 'oauth2', '["Repository","PullRequest","Issue","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('vercel', 'vercel', 'development', 'oauth2', '["Deployment","Project","Domain","EnvVariable","Team"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('openai', 'openai', 'ai', 'api_key', '["Model","Conversation","Embedding"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('anthropic', 'anthropic', 'ai', 'api_key', '["Model","Conversation"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('cohere', 'cohere', 'ai', 'api_key', '["Model","Embedding"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('perplexity', 'perplexity', 'ai', 'api_key', '["Research","Citation"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('kimi', 'moonshot', 'ai', 'api_key', '["Model","Conversation"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('stripe', 'stripe', 'finance', 'api_key', '["Customer","Invoice","PaymentIntent","Charge"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('quickbooks', 'intuit', 'finance', 'oauth2', '["Invoice","Transaction","Customer","Account"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('xero', 'xero', 'finance', 'oauth2', '["Invoice","Contact","Account","Transaction"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('google-analytics', 'google', 'analytics', 'oauth2', '["Event","PageView","Session","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('mixpanel', 'mixpanel', 'analytics', 'api_key', '["Event","User","Funnel"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('segment', 'segment', 'marketing', 'api_key', '["User","Event","Trait"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('workday', 'workday', 'hr', 'oauth2', '["Employee","Payroll","Benefit"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('bamboohr', 'bamboohr', 'hr', 'api_key', '["Employee","TimeOff","PerformanceReview"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('aws', 'aws', 'cloud', 'api_key', '["Instance","Bucket","Function","Database"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('azure', 'microsoft', 'cloud', 'oauth2', '["VirtualMachine","StorageAccount","Function"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('gcp', 'google', 'cloud', 'oauth2', '["ComputeInstance","Bucket","Dataset"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('copper', 'copper', 'crm', 'oauth2', '["Contact","Opportunity","Task","Company"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('attio', 'attio', 'crm', 'oauth2', '["Contact","Company","Deal","Note"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('outlook', 'microsoft', 'communication', 'oauth2', '["Message","Event","Contact","Calendar"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('front', 'front', 'communication', 'oauth2', '["Message","Contact","Team","Comment"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('jira', 'jira', 'development', 'oauth2', '["Issue","Sprint","Board","Project","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('linear', 'linear', 'development', 'oauth2', '["Issue","Project","Cycle","Team","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('clickup', 'clickup', 'productivity', 'oauth2', '["Task","Space","List","Folder","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('basecamp', 'basecamp', 'productivity', 'oauth2', '["Project","Todo","Message","Schedule"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('mailchimp', 'mailchimp', 'marketing', 'oauth2', '["Campaign","Audience","Automation","Member"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('activecampaign', 'activecampaign', 'marketing', 'api_key', '["Contact","Campaign","Automation","Deal"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('marketo', 'marketo', 'marketing', 'oauth2', '["Lead","Campaign","Program","Activity"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('klaviyo', 'klaviyo', 'marketing', 'api_key', '["Profile","Campaign","Flow","Metric"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('shopify', 'shopify', 'ecommerce', 'oauth2', '["Product","Order","Customer","Inventory"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('woocommerce', 'woocommerce', 'ecommerce', 'api_key', '["Product","Order","Customer","Coupon"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('dropbox', 'dropbox', 'productivity', 'oauth2', '["File","Folder","Share"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('box', 'box', 'productivity', 'oauth2', '["File","Folder","User","Task"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('figma', 'figma', 'design', 'oauth2', '["File","Comment","Component","Team"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('gorgias', 'gorgias', 'support', 'api_key', '["Ticket","Contact","Order"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('greenhouse', 'greenhouse', 'hr', 'api_key', '["Candidate","Job","Interview","Offer"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('lever', 'lever', 'hr', 'oauth2', '["Candidate","Posting","Interview","Opportunity"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('amplitude', 'amplitude', 'analytics', 'api_key', '["Event","User","Chart","Cohort"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('netsuite', 'netsuite', 'finance', 'oauth2', '["Transaction","Invoice","Customer","Item"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('chargebee', 'chargebee', 'finance', 'api_key', '["Subscription","Invoice","Customer","Plan"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('typeform', 'typeform', 'productivity', 'oauth2', '["Form","Response","Theme"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('webflow', 'webflow', 'development', 'oauth2', '["Site","Page","Collection","Form"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('zoom', 'zoom', 'communication', 'oauth2', '["Meeting","Webinar","Recording","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('calendly', 'calendly', 'productivity', 'oauth2', '["Event","Invitee","User"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('airtable', 'airtable', 'productivity', 'api_key', '["Base","Table","Record","View"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('coda', 'coda', 'productivity', 'oauth2', '["Doc","Table","Row","Pack"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

INSERT INTO spine_connector_catalog (connector_id, key, category, auth_type, supported_entities_jsonb, event_types_jsonb, status) VALUES ('discord', 'discord', 'communication', 'oauth2', '["Server","Channel","Message","Member"]'::jsonb, '[]'::jsonb, 'available')
  ON CONFLICT (connector_id) DO UPDATE SET
    key = EXCLUDED.key,
    category = EXCLUDED.category,
    auth_type = EXCLUDED.auth_type,
    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,
    event_types_jsonb = EXCLUDED.event_types_jsonb,
    status = EXCLUDED.status,
    updated_at = now();

COMMIT;
