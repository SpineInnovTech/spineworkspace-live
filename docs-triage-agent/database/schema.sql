-- Document Triage Agent Database Schema
-- PostgreSQL with Neon (vector extension enabled)

-- Enable vector extension for similarity search
CREATE EXTENSION IF NOT EXISTS vector;

-- Documents table - stores all documentation
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_hash TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    source_repo TEXT NOT NULL,
    source_path TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_duplicate BOOLEAN DEFAULT FALSE,
    duplicate_of UUID REFERENCES documents(id),
    enhancement_of UUID REFERENCES documents(id),
    decision_version INTEGER DEFAULT 1,
    status TEXT DEFAULT 'pending' -- 'pending', 'approved', 'rejected'
);

-- Document embeddings for semantic similarity search
CREATE TABLE IF NOT EXISTS document_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    embedding VECTOR(1536),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Evolution tracking - tracks how documents evolve over time
CREATE TABLE IF NOT EXISTS document_evolution (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    previous_version_id UUID REFERENCES documents(id),
    change_type TEXT NOT NULL, -- 'enhancement', 'replacement', 'new', 'duplicate'
    change_summary TEXT,
    similarity_score FLOAT,
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Decision tracking - tracks key decisions and their evolution
CREATE TABLE IF NOT EXISTS decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_key TEXT UNIQUE NOT NULL,
    current_value TEXT NOT NULL,
    document_id UUID REFERENCES documents(id),
    version INTEGER DEFAULT 1,
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);

-- Decision history - preserves all versions of decisions
CREATE TABLE IF NOT EXISTS decision_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_id UUID REFERENCES decisions(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    value TEXT NOT NULL,
    document_id UUID REFERENCES documents(id),
    replaced_by UUID REFERENCES decision_history(id),
    change_reason TEXT,
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_documents_content_hash ON documents(content_hash);
CREATE INDEX idx_documents_source_repo ON documents(source_repo);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_created_at ON documents(created_at DESC);

CREATE INDEX idx_embeddings_document_id ON document_embeddings(document_id);
CREATE INDEX idx_embeddings_embedding ON document_embeddings USING ivfflat (embedding vector_cosine_ops);

CREATE INDEX idx_evolution_document_id ON document_evolution(document_id);
CREATE INDEX idx_evolution_changed_at ON document_evolution(changed_at DESC);

CREATE INDEX idx_decisions_decision_key ON decisions(decision_key);
CREATE INDEX idx_decisions_is_active ON decisions(is_active);
CREATE INDEX idx_decisions_last_updated ON decisions(last_updated_at DESC);

CREATE INDEX idx_decision_history_decision_id ON decision_history(decision_id);
CREATE INDEX idx_decision_history_version ON decision_history(version);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
