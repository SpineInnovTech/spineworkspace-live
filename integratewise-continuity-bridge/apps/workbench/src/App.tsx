import React, { useState, useEffect } from 'react';

// Mock types
interface Proposal {
  id: string;
  action: string;
  source: string;
  target: string;
  confidence: number;
  reasoning: string;
  status: 'pending' | 'approved' | 'rejected';
  params: Record<string, any>;
}

interface Memory {
  id: string;
  content: string;
  scope: 'Personal' | 'Work' | 'Organization' | 'AI';
  rank: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'desk' | 'explorer' | 'vault' | 'manager' | 'mcp'>('desk');
  
  // State for interactive My Desk
  const [proposals, setProposals] = useState<Proposal[]>([
    {
      id: 'prop-1024',
      action: 'Schedule QBR Call',
      source: 'Slack + Salesforce Signal',
      target: 'Salesforce Meeting Calendar',
      confidence: 94,
      reasoning: 'Slack channel #acme-cs escalations detected high risk keywords alongside Salesforce client health score drop to 62. Proposing immediate executive touchpoint.',
      status: 'pending',
      params: { attendee: 'CEO Acme Corp', date: '2026-07-06', priority: 'high' }
    },
    {
      id: 'prop-1025',
      action: 'Create Escalation Ticket',
      source: 'HubSpot Support Signal',
      target: 'Jira Software Support Board',
      confidence: 76,
      reasoning: 'HubSpot customer report indicates technical service degradation on production servers. Correlating to open infrastructure tickets in Jira.',
      status: 'pending',
      params: { issue_key: 'JIRA-4821', priority: 'critical', assignee: 'Support Lead' }
    },
    {
      id: 'prop-1026',
      action: 'Archive Stale Opportunity',
      source: 'Salesforce Stage Age Signal',
      target: 'Salesforce CRM Pipeline',
      confidence: 62,
      reasoning: 'Deal has stalled in pre-negotiation stage for 90 days. Proposing soft archive to keep RevOps projections clean.',
      status: 'pending',
      params: { opportunity_id: 'OPP-891', age_days: 90 }
    }
  ]);

  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(proposals[0]);

  // State for Integration Manager pluggable configurations
  const [authProvider, setAuthProvider] = useState<'jwt' | 'clerk' | 'descope' | 'stack'>('jwt');
  const [databaseTarget, setDatabaseTarget] = useState<'d1' | 'neon' | 'supabase' | 'rds'>('d1');
  const [aiProvider, setAiProvider] = useState<'gpt-5-mini' | 'claude' | 'grok' | 'ollama'>('gpt-5-mini');
  const [deploymentTarget, setDeploymentTarget] = useState<'cloudflare' | 'vercel' | 'aws'>('cloudflare');

  // State for Memory Vault Search
  const [memorySearch, setMemorySearch] = useState('');
  const allMemories: Memory[] = [
    { id: 'mem-1', content: 'Customer support escalations on Friday must ping the executive tier automatically.', scope: 'Organization', rank: 95 },
    { id: 'mem-2', content: 'Acme Corp contract renewal is scheduled for September 2026. Keep executive context warm.', scope: 'Work', rank: 88 },
    { id: 'mem-3', content: 'Personal preference: summarize client timeline events using structured checklists.', scope: 'Personal', rank: 74 },
    { id: 'mem-4', content: 'AI Twin learned: Salesforce pipeline updates should always cross-reference Slack channel archives.', scope: 'AI', rank: 91 }
  ];
  const [memories, setMemories] = useState<Memory[]>(allMemories);

  useEffect(() => {
    if (!memorySearch) {
      setMemories(allMemories);
    } else {
      setMemories(
        allMemories.filter(m => m.content.toLowerCase().includes(memorySearch.toLowerCase()))
      );
    }
  }, [memorySearch]);

  // State for MCP Log Stream
  const [mcpLogs, setMcpLogs] = useState<string[]>([
    '[SSE Gateway] Inbound connection initialized: Cursor Client v3.9',
    '[SSE Gateway] JWT Authentication successful: Tenant "integratewise-tenant-1"',
    '[McpRpc] Received request: method = "tools/list"',
    '[McpRpc] Sent response: 6 capabilities exposed as client tools',
    '[McpRpc] Received invocation: spine_entity_get { id: "ent-4482" }',
    '[McpRpc] Resolved capability spine.entity.get via D1 Database Cache',
    '[McpRpc] Execution complete: returned result (id: ent-4482)'
  ]);

  useEffect(() => {
    if (activeTab === 'mcp') {
      const interval = setInterval(() => {
        const methods = ['tools/list', 'resources/list', 'prompts/get', 'tools/call'];
        const method = methods[Math.floor(Math.random() * methods.length)];
        const newLog = `[McpRpc] Received request: method = "${method}" at ${new Date().toLocaleTimeString()}`;
        setMcpLogs(prev => [...prev.slice(-20), newLog]);
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  const handleApprove = (id: string) => {
    setProposals(prev =>
      prev.map(p => (p.id === id ? { ...p, status: 'approved' } : p))
    );
    if (selectedProposal?.id === id) {
      setSelectedProposal(prev => prev ? { ...prev, status: 'approved' } : null);
    }
  };

  const handleReject = (id: string) => {
    setProposals(prev =>
      prev.map(p => (p.id === id ? { ...p, status: 'rejected' } : p))
    );
    if (selectedProposal?.id === id) {
      setSelectedProposal(prev => prev ? { ...prev, status: 'rejected' } : null);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', padding: '16px', gap: '16px' }}>
      
      {/* Sidebar navigation */}
      <div className="glass-panel" style={{ width: '280px', display: 'flex', flexDirection: 'column', padding: '24px', gap: '24px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 600, color: 'var(--accent-purple)', marginBottom: '4px' }}>IntegrateWise</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%' }} className="pulse-emerald"></span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Continuity Bridge v1.0</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <button 
            onClick={() => setActiveTab('desk')}
            style={{
              padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'desk' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              color: activeTab === 'desk' ? 'var(--text-primary)' : 'var(--text-secondary)', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
              fontFamily: 'var(--font-sans)', fontWeight: 500, transition: 'all 0.2s'
            }}
          >
            <span>📥</span> Action Desk ({proposals.filter(p => p.status === 'pending').length})
          </button>
          <button 
            onClick={() => setActiveTab('explorer')}
            style={{
              padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'explorer' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              color: activeTab === 'explorer' ? 'var(--text-primary)' : 'var(--text-secondary)', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
              fontFamily: 'var(--font-sans)', fontWeight: 500, transition: 'all 0.2s'
            }}
          >
            <span>🌀</span> Spine Explorer
          </button>
          <button 
            onClick={() => setActiveTab('vault')}
            style={{
              padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'vault' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              color: activeTab === 'vault' ? 'var(--text-primary)' : 'var(--text-secondary)', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
              fontFamily: 'var(--font-sans)', fontWeight: 500, transition: 'all 0.2s'
            }}
          >
            <span>🔐</span> Memory Vault
          </button>
          <button 
            onClick={() => setActiveTab('manager')}
            style={{
              padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'manager' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              color: activeTab === 'manager' ? 'var(--text-primary)' : 'var(--text-secondary)', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
              fontFamily: 'var(--font-sans)', fontWeight: 500, transition: 'all 0.2s'
            }}
          >
            <span>⚙️</span> Integration Manager
          </button>
          <button 
            onClick={() => setActiveTab('mcp')}
            style={{
              padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'mcp' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              color: activeTab === 'mcp' ? 'var(--text-primary)' : 'var(--text-secondary)', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
              fontFamily: 'var(--font-sans)', fontWeight: 500, transition: 'all 0.2s'
            }}
          >
            <span>📺</span> MCP Live Streams
          </button>
        </div>

        <div className="glass-panel" style={{ padding: '16px', borderRadius: '8px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(255,255,255,0.01)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Spine DB Cache:</span>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>D1 Active</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Postgres SSOT:</span>
            <span style={{ color: 'var(--accent-indigo)' }}>HyperDrive</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Queues:</span>
            <span style={{ color: 'var(--accent-emerald)' }}>Operational</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', overflow: 'hidden' }}>
        
        {/* Top bar */}
        <div className="glass-panel" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 600 }}>
              {activeTab === 'desk' && '📥 Action Desk / My Desk'}
              {activeTab === 'explorer' && '🌀 Spine Explorer & Health'}
              {activeTab === 'vault' && '🔐 Memory Vault Search'}
              {activeTab === 'manager' && '⚙️ Integration Manager Configurations'}
              {activeTab === 'mcp' && '📺 Model Context Protocol Logs'}
            </h1>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {activeTab === 'desk' && 'Governance decisions and active approval flows'}
              {activeTab === 'explorer' && 'Timeline signals and canonical connector states'}
              {activeTab === 'vault' && 'Search and promote consolidated context memories'}
              {activeTab === 'manager' && 'Manage your swappable frontend, database, AI, and auth targets'}
              {activeTab === 'mcp' && 'Real-time JSON-RPC payload events from inbound tools'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--panel-border)', borderRadius: '6px', padding: '6px 12px', fontSize: '12px' }}>
              Tenant: <span style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>integratewise-tenant-1</span>
            </div>
          </div>
        </div>

        {/* Dynamic Inner views */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
          
          {/* 1. Action Desk */}
          {activeTab === 'desk' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {proposals.map(p => (
                <div 
                  key={p.id}
                  onClick={() => setSelectedProposal(p)}
                  className="glass-panel"
                  style={{
                    padding: '20px', cursor: 'pointer', display: 'flex', gap: '20px', alignItems: 'center',
                    borderColor: selectedProposal?.id === p.id ? 'var(--accent-purple)' : 'var(--panel-border)',
                    background: selectedProposal?.id === p.id ? 'rgba(168, 85, 247, 0.03)' : 'var(--panel-bg)'
                  }}
                >
                  <div className="radial-progress" style={{ '--progress': `${p.confidence}%` } as any}>
                    <span className="radial-progress-val">{p.confidence}%</span>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: 600, fontFamily: 'var(--font-display)' }}>{p.action}</h4>
                      <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', background: p.status === 'pending' ? 'rgba(239, 68, 68, 0.1)' : p.status === 'approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.05)', color: p.status === 'pending' ? 'var(--accent-red)' : p.status === 'approved' ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}>
                        {p.status.toUpperCase()}
                      </span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      Source: {p.source} → Target: {p.target}
                    </p>
                    <p style={{ fontSize: '12px', lineHeight: 1.4 }}>{p.reasoning}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. Spine Explorer */}
          {activeTab === 'explorer' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                {[
                  { name: 'Salesforce CRM', status: 'Connected', metrics: '247 Accounts · ARR $1.2M', glow: 'pulse-emerald' },
                  { name: 'Slack Messaging', status: 'Connected', metrics: '12 Channels · #acme-cs active', glow: 'pulse-emerald' },
                  { name: 'HubSpot', status: 'Connected', metrics: '5 Contact Records Synced', glow: 'pulse-emerald' },
                  { name: 'GitHub Developer Context', status: 'Connected', metrics: '3 Pull Requests Scanned', glow: 'pulse-emerald' }
                ].map((c, i) => (
                  <div key={i} className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '13px', fontWeight: 600 }}>{c.name}</h4>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%' }} className={c.glow}></span>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--accent-cyan)' }}>{c.status}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{c.metrics}</span>
                  </div>
                ))}
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Timeline Signals Feed</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderLeft: '1px solid rgba(255,255,255,0.05)', paddingLeft: '16px', marginLeft: '8px' }}>
                  {[
                    { time: '18:42:04', event: 'Slack message escalation: client Acme Corp reporting critical DB lockouts in #acme-cs channel', tag: 'slack.message.escalation' },
                    { time: '18:30:12', event: 'Salesforce Opportunity owner modified on Opportunity "Acme Renewal 2026"', tag: 'spine.entity.update' },
                    { time: '17:15:48', event: 'HubSpot ticket #4812 created: "API endpoint returning 504 gateway timeout"', tag: 'hubspot.ticket.create' },
                    { time: '15:20:11', event: 'GitHub PR #42 merged: "Fix key collision on user metadata mappings"', tag: 'github.pr.merge' }
                  ].map((e, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <div style={{ position: 'absolute', width: '9px', height: '9px', borderRadius: '50%', background: 'var(--accent-purple)', left: '-21px', top: '4px' }}></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--accent-cyan)' }}>{e.tag}</span>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{e.time}</span>
                      </div>
                      <p style={{ fontSize: '12px' }}>{e.event}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. Memory Vault */}
          {activeTab === 'vault' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="glass-panel" style={{ padding: '16px' }}>
                <input 
                  type="text" 
                  placeholder="🔍 Search memory embeddings (e.g. support, Acme contract, AI rules)..."
                  value={memorySearch}
                  onChange={(e) => setMemorySearch(e.target.value)}
                  style={{
                    width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--panel-border)',
                    background: 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {memories.map(m => (
                  <div key={m.id} className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span style={{ fontSize: '10px', color: 'var(--accent-purple)', fontWeight: 600, letterSpacing: '0.05em' }}>{m.scope.toUpperCase()} SCOPE</span>
                      <p style={{ fontSize: '13px' }}>{m.content}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Vector Relevance</div>
                      <div style={{ fontSize: '15px', color: 'var(--accent-emerald)', fontWeight: 600 }}>{m.rank}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Integration Manager */}
          {activeTab === 'manager' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                
                {/* Auth swapper */}
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Identity & Auth Provider</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                    {[
                      { id: 'jwt', name: 'Gateway JWT' },
                      { id: 'clerk', name: 'Clerk Auth' },
                      { id: 'descope', name: 'Descope SSO' },
                      { id: 'stack', name: 'Stack Auth' }
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => setAuthProvider(p.id as any)}
                        style={{
                          padding: '10px', borderRadius: '6px', border: '1px solid',
                          borderColor: authProvider === p.id ? 'var(--accent-purple)' : 'var(--panel-border)',
                          background: authProvider === p.id ? 'rgba(168, 85, 247, 0.1)' : 'transparent',
                          color: authProvider === p.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                          cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '12px'
                        }}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* DB swapper */}
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Relational Storage System</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                    {[
                      { id: 'd1', name: 'Cloudflare D1 Cache' },
                      { id: 'neon', name: 'Neon Postgres (HyperDrive)' },
                      { id: 'supabase', name: 'Supabase Postgres' },
                      { id: 'rds', name: 'AWS RDS Cluster' }
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => setDatabaseTarget(p.id as any)}
                        style={{
                          padding: '10px', borderRadius: '6px', border: '1px solid',
                          borderColor: databaseTarget === p.id ? 'var(--accent-purple)' : 'var(--panel-border)',
                          background: databaseTarget === p.id ? 'rgba(168, 85, 247, 0.1)' : 'transparent',
                          color: databaseTarget === p.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                          cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '12px'
                        }}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI swapper */}
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>AI Reasoning Engine</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                    {[
                      { id: 'gpt-5-mini', name: 'GPT-5-mini (OpenRouter)' },
                      { id: 'claude', name: 'Anthropic Claude' },
                      { id: 'grok', name: 'Grok Beta' },
                      { id: 'ollama', name: 'Local Ollama (Dev)' }
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => setAiProvider(p.id as any)}
                        style={{
                          padding: '10px', borderRadius: '6px', border: '1px solid',
                          borderColor: aiProvider === p.id ? 'var(--accent-purple)' : 'var(--panel-border)',
                          background: aiProvider === p.id ? 'rgba(168, 85, 247, 0.1)' : 'transparent',
                          color: aiProvider === p.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                          cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '12px'
                        }}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Deployment swapper */}
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Cloud Host Target</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                    {[
                      { id: 'cloudflare', name: 'Cloudflare Pages' },
                      { id: 'vercel', name: 'Vercel / Next.js' },
                      { id: 'aws', name: 'AWS Lambda/S3' }
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => setDeploymentTarget(p.id as any)}
                        style={{
                          padding: '10px', borderRadius: '6px', border: '1px solid',
                          borderColor: deploymentTarget === p.id ? 'var(--accent-purple)' : 'var(--panel-border)',
                          background: deploymentTarget === p.id ? 'rgba(168, 85, 247, 0.1)' : 'transparent',
                          color: deploymentTarget === p.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                          cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '12px'
                        }}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Manifest Console */}
              <div className="glass-panel" style={{ padding: '24px', background: 'rgba(0,0,0,0.2)' }}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '8px' }}>DYNAMIC RESOLVER ROUTING MANIFEST</h4>
                <pre style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
{`{
  "resolver": "IntegrationManager",
  "active_auth": { "provider": "${authProvider}", "enforcement": "Gateway JWT Sign-Verify" },
  "active_database": { "engine": "${databaseTarget}", "topology": "${databaseTarget === 'd1' ? 'Operational D1 Cache' : 'Central SSOT via HyperDrive'}" },
  "active_ai_reasoner": { "model": "${aiProvider}", "mode": "Twin-Orchestrator-DO" },
  "active_deployment": { "hosting": "${deploymentTarget}", "edge_rendering": true }
}`}
                </pre>
              </div>
            </div>
          )}

          {/* 5. MCP Streams */}
          {activeTab === 'mcp' && (
            <div className="glass-panel" style={{ padding: '24px', background: '#05070a', fontFamily: 'monospace', fontSize: '12px', border: '1px solid rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '300px' }}>
              <div style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>CONSOLE STREAM -- SSE LOGS -- (POLLING INBOUND MULTI-TENANT MCP CHANNEL)</div>
              <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '8px' }}></div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
                {mcpLogs.map((log, i) => (
                  <div key={i} style={{ color: log.startsWith('[McpRpc]') ? 'var(--text-primary)' : 'var(--accent-cyan)' }}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Right Context Inspector Sidebar */}
      <div className="glass-panel" style={{ width: '320px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 600, color: 'var(--accent-purple)' }}>Context Inspector</h3>
        
        {activeTab === 'desk' && selectedProposal ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ID: {selectedProposal.id}</div>
              <h4 style={{ fontSize: '16px', fontWeight: 600, marginTop: '2px' }}>{selectedProposal.action}</h4>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Originating Signals</span>
              <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '12px' }}>
                {selectedProposal.source}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Execution Parameters</span>
              <pre style={{ padding: '8px', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace' }}>
                {JSON.stringify(selectedProposal.params, null, 2)}
              </pre>
            </div>

            <div style={{ flex: 1 }}></div>

            {selectedProposal.status === 'pending' ? (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => handleApprove(selectedProposal.id)}
                  style={{ flex: 1, padding: '12px', borderRadius: '6px', border: 'none', background: 'var(--accent-purple)', color: '#fff', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 600 }}
                >
                  Approve
                </button>
                <button 
                  onClick={() => handleReject(selectedProposal.id)}
                  style={{ padding: '12px', borderRadius: '6px', border: '1px solid var(--accent-red)', background: 'transparent', color: 'var(--accent-red)', cursor: 'pointer', fontFamily: 'var(--font-sans)', width: '70px' }}
                >
                  Deny
                </button>
              </div>
            ) : (
              <div style={{
                padding: '12px', borderRadius: '6px', textAlign: 'center', fontWeight: 600, fontSize: '13px',
                background: selectedProposal.status === 'approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: selectedProposal.status === 'approved' ? 'var(--accent-emerald)' : 'var(--accent-red)'
              }}>
                Action {selectedProposal.status === 'approved' ? 'Approved' : 'Denied'}
              </div>
            )}
          </div>
        ) : (
          <div style={{ color: 'var(--text-secondary)', fontSize: '12px', fontStyle: 'italic', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {activeTab === 'desk' ? 'Select a proposal card to inspect' : 'No inspector focus context active'}
          </div>
        )}
      </div>

    </div>
  );
}
