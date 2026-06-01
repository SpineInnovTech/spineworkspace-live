-- ============================================================================
-- Migration 035: BI Schema - Episodes
--
-- Implements the episodes schema for logical groupings of work, events, and knowledge.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS episodes;

-- 1. Episodes
DROP TABLE IF EXISTS episodes.episodes CASCADE;
CREATE TABLE episodes.episodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  title VARCHAR NOT NULL,
  description TEXT,
  status VARCHAR NOT NULL DEFAULT 'active', -- 'active', 'archived'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Episode Members
DROP TABLE IF EXISTS episodes.episode_members CASCADE;
CREATE TABLE episodes.episode_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  episode_id UUID NOT NULL REFERENCES episodes.episodes(id) ON DELETE CASCADE,
  member_type VARCHAR NOT NULL, -- 'entity', 'org_memory', 'decision'
  member_id UUID NOT NULL, -- The ID of the actual record
  context_role VARCHAR, -- Why is it part of this episode?
  added_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_episodes_tenant ON episodes.episodes(tenant_id);
CREATE INDEX idx_episode_members_episode ON episodes.episode_members(episode_id);
CREATE INDEX idx_episode_members_member ON episodes.episode_members(member_id, member_type);

-- RLS Policies
ALTER TABLE episodes.episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE episodes.episode_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON episodes.episodes FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON episodes.episode_members FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
