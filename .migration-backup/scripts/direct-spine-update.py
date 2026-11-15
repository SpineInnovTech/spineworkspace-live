#!/usr/bin/env python3
"""
Direct Spine Update from Phase 1 Index

Reads the Phase 1 session index (~/.iw-memory/dev-spine-staging/phase1/index/sessions.index.jsonl)
and promotes work + memory records directly to the iw-customer-zero Spine D1 database.

This bypasses the full extraction/normalization pipeline and uses the already-indexed
session data to create consolidated memory records.

Run with: python3 scripts/direct-spine-update.py
"""

import json
import hashlib
import os
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from collections import defaultdict

# Configuration
PHASE1_INDEX = Path.home() / ".iw-memory/dev-spine-staging/phase1/index/sessions.index.jsonl"
PHASE1_PROJECTS = Path.home() / ".iw-memory/dev-spine-staging/phase1/projects/registry.json"
D1_DB = "spineworkspace-spine-cache"
TENANT_ID = "iw-customer-zero"
ENVIRONMENT = "development"
BATCH_SIZE = 20  # D1 batch size limit

# Paths
WORKDIR = Path.home() / "Github/spineworkspace-live/services/continuity"

def compute_hash(content: str) -> str:
    """Compute SHA-256 hash for content-based dedup."""
    return hashlib.sha256(content.encode('utf-8')).hexdigest()

def load_sessions() -> list[dict]:
    """Load session records from Phase 1 index."""
    sessions = []
    with open(PHASE1_INDEX, 'r') as f:
        for line in f:
            line = line.strip()
            if line:
                sessions.append(json.loads(line))
    return sessions

def load_projects() -> dict:
    """Load project registry."""
    with open(PHASE1_PROJECTS, 'r') as f:
        projects = json.load(f)
    return {p['project']: p for p in projects}

def classify_session(session: dict) -> str:
    """Classify session as work, memory, or config."""
    thread_name = session.get('thread_name', '').lower()
    first_prompt = session.get('first_user_prompt', '').lower()
    
    # Config patterns (exclude)
    config_patterns = ['config.toml', 'settings.toml', 'mcp.json', 'credentials', 'auth.json']
    if any(p in thread_name or p in first_prompt for p in config_patterns):
        return 'config'
    
    # Work patterns (has objective, project, status)
    work_patterns = ['build', 'create', 'implement', 'fix', 'deploy', 'add', 'update', 'refactor', 'design']
    if any(p in thread_name for p in work_patterns):
        return 'work'
    
    # Memory patterns (insights, decisions, learning)
    memory_patterns = ['decision', 'learn', 'insight', 'architecture', 'pattern', 'doctrine']
    if any(p in thread_name or p in first_prompt for p in memory_patterns):
        return 'memory'
    
    # Default to work if in a project
    if session.get('project') and session['project'] != 'unknown':
        return 'work'
    
    return 'memory'

def extract_work_record(session: dict, project_data: dict) -> dict:
    """Extract work record from session."""
    thread_name = session.get('thread_name', 'Untitled Session')
    project = session.get('project', 'unknown')
    
    # Derive objective from thread name
    objective = thread_name[:200] if thread_name else 'Development work'
    
    # Determine status based on session timing
    started_at = session.get('started_at', '')
    ended_at = session.get('ended_at', '')
    status = 'completed' if ended_at else 'in_progress'
    
    # Compute content hash for dedup
    content_str = f"{project}:{objective}:{started_at}"
    content_hash = compute_hash(content_str)
    
    return {
        'id': f"work-{content_hash[:16]}",
        'type': 'work',
        'objective': objective,
        'project': project,
        'status': status,
        'owner': 'nirmal',
        'contributors': ['nirmal', 'codex', 'kimi'],
        'source_systems': [session.get('source', 'unknown')],
        'artifacts': [],
        'decisions': [],
        'memories': [],
        'dependencies': [],
        'outcomes': [],
        'started_at': started_at,
        'updated_at': ended_at or started_at,
        'provenance': [{
            'source': session.get('source'),
            'session_id': session.get('session_id'),
            'source_path': session.get('source_path'),
            'size_bytes': session.get('size_bytes', 0)
        }],
        'content_hash': content_hash,
        'tenant_id': TENANT_ID,
        'environment': ENVIRONMENT
    }

def extract_memory_record(session: dict) -> dict:
    """Extract memory record from session."""
    thread_name = session.get('thread_name', 'Untitled Session')
    first_prompt = session.get('first_user_prompt', '')[:500]
    
    # Compute content hash for dedup
    content_str = f"{thread_name}:{first_prompt}"
    content_hash = compute_hash(content_str)
    
    return {
        'id': f"mem-{content_hash[:16]}",
        'type': 'memory',
        'title': thread_name[:200],
        'content': first_prompt,
        'source': session.get('source'),
        'source_path': session.get('source_path'),
        'source_system': session.get('source'),
        'project': session.get('project', 'unknown'),
        'work_id': None,  # Will be linked later
        'entity_refs': [],
        'provenance': [{
            'source': session.get('source'),
            'session_id': session.get('session_id'),
            'source_path': session.get('source_path')
        }],
        'observed_at': session.get('started_at', datetime.utcnow().isoformat()),
        'created_at': datetime.utcnow().isoformat(),
        'confidence': 0.85,
        'canonical_status': 'active',
        'content_hash': content_hash,
        'tenant_id': TENANT_ID,
        'environment': ENVIRONMENT
    }

def deduplicate_records(records: list[dict]) -> list[dict]:
    """Deduplicate records by content_hash, merging provenance."""
    seen = {}
    for record in records:
        h = record['content_hash']
        if h in seen:
            # Merge provenance
            existing = seen[h]
            existing['provenance'].extend(record['provenance'])
            # Merge source_systems
            for ss in record.get('source_systems', []):
                if ss not in existing.get('source_systems', []):
                    existing.setdefault('source_systems', []).append(ss)
        else:
            seen[h] = record
    return list(seen.values())

def build_work_insert(work: dict) -> str:
    """Build SQL INSERT for work record."""
    def escape(s):
        return str(s).replace("'", "''")
    
    return f"""INSERT OR REPLACE INTO consolidated_memories 
(id, tenant_id, type, title, content, source_system, project, metadata, created_at, updated_at)
VALUES (
    '{escape(work["id"])}',
    '{escape(TENANT_ID)}',
    'work',
    '{escape(work["objective"][:200])}',
    '{escape(json.dumps(work)[:10000])}',
    '{escape(",".join(work.get("source_systems", [])))}',
    '{escape(work.get("project", ""))}',
    '{escape(json.dumps({"status": work.get("status"), "owner": work.get("owner"), "contributors": work.get("contributors", []), "provenance": work.get("provenance", [])}))}',
    '{escape(work.get("started_at", datetime.utcnow().isoformat()))}',
    '{escape(datetime.utcnow().isoformat())}'
);"""

def build_memory_insert(memory: dict) -> str:
    """Build SQL INSERT for memory record."""
    def escape(s):
        return str(s).replace("'", "''")
    
    return f"""INSERT OR REPLACE INTO consolidated_memories 
(id, tenant_id, type, title, content, source_system, project, metadata, created_at, updated_at)
VALUES (
    '{escape(memory["id"])}',
    '{escape(TENANT_ID)}',
    'memory',
    '{escape(memory["title"][:200])}',
    '{escape(memory["content"][:10000])}',
    '{escape(memory.get("source_system", ""))}',
    '{escape(memory.get("project", ""))}',
    '{escape(json.dumps({"confidence": memory.get("confidence"), "canonical_status": memory.get("canonical_status"), "provenance": memory.get("provenance", [])}))}',
    '{escape(memory.get("observed_at", datetime.utcnow().isoformat()))}',
    '{escape(datetime.utcnow().isoformat())}'
);"""

def execute_batch(statements: list[str], label: str) -> int:
    """Execute batch SQL via wrangler d1 execute."""
    if not statements:
        return 0
    
    tmp_file = f"/tmp/iw_spine_batch_{os.getpid()}_{hash(str(statements)) % 10000}.sql"
    with open(tmp_file, 'w') as f:
        f.write('\n'.join(statements))
    
    try:
        result = subprocess.run(
            ['wrangler', 'd1', 'execute', D1_DB, '--remote', f'--file={tmp_file}', '--yes'],
            cwd=str(WORKDIR),
            capture_output=True,
            text=True,
            timeout=60
        )
        
        if result.returncode == 0:
            print(f"  ✅ {label}: {len(statements)} statements executed")
            return len(statements)
        else:
            stderr = result.stderr
            if 'UNIQUE constraint' in stderr or 'already exists' in stderr:
                print(f"  ⚠️ {label}: some records already exist (idempotent)")
                return len(statements)
            else:
                print(f"  ❌ {label} failed: {stderr[:300]}")
                return 0
    except subprocess.TimeoutExpired:
        print(f"  ❌ {label}: timeout")
        return 0
    except Exception as e:
        print(f"  ❌ {label}: {e}")
        return 0
    finally:
        try:
            os.unlink(tmp_file)
        except:
            pass

def main():
    print("=" * 60)
    print(" Customer Zero — Direct Spine Update")
    print(f" Tenant: {TENANT_ID}")
    print(f" Environment: {ENVIRONMENT}")
    print("=" * 60)
    print()
    
    # Load Phase 1 data
    print("📂 Loading Phase 1 index...")
    sessions = load_sessions()
    projects = load_projects()
    print(f"   Found {len(sessions)} sessions across {len(projects)} projects")
    print()
    
    # Classify and extract records
    print("🔍 Classifying and extracting records...")
    work_records = []
    memory_records = []
    
    for session in sessions:
        classification = classify_session(session)
        
        if classification == 'work':
            work_records.append(extract_work_record(session, projects.get(session.get('project', ''), {})))
        elif classification == 'memory':
            memory_records.append(extract_memory_record(session))
        # Skip 'config' records
    
    print(f"   Work records: {len(work_records)}")
    print(f"   Memory records: {len(memory_records)}")
    print()
    
    # Deduplicate
    print("🔄 Deduplicating records...")
    work_records = deduplicate_records(work_records)
    memory_records = deduplicate_records(memory_records)
    print(f"   After dedup: {len(work_records)} works, {len(memory_records)} memories")
    print()
    
    # Build SQL statements
    print("📝 Building SQL statements...")
    work_statements = [build_work_insert(w) for w in work_records]
    memory_statements = [build_memory_insert(m) for m in memory_records]
    all_statements = work_statements + memory_statements
    print(f"   Total statements: {len(all_statements)}")
    print()
    
    # Execute in batches
    print("⚡ Executing D1 batches...")
    executed = 0
    for i in range(0, len(all_statements), BATCH_SIZE):
        batch = all_statements[i:i + BATCH_SIZE]
        label = f"Batch {i // BATCH_SIZE + 1}/{(len(all_statements) + BATCH_SIZE - 1) // BATCH_SIZE}"
        executed += execute_batch(batch, label)
    
    print()
    print("=" * 60)
    print(" SPINE UPDATE COMPLETE")
    print(f"   Work records: {len(work_records)}")
    print(f"   Memory records: {len(memory_records)}")
    print(f"   Statements executed: {executed}")
    print(f"   Target: {TENANT_ID} ({ENVIRONMENT})")
    print("=" * 60)
    print()
    print("🔜 Next: Run sync-memory-vault.ts for full vault sync")

if __name__ == '__main__':
    main()
