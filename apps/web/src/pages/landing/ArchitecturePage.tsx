import { Link } from 'react-router';
import { APP_SIGNUP_URL } from '@/lib/app-urls';
import { 
  Layers, Database, Brain, ArrowRight,
  Server, Check, ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/landing/sections/Navigation';
import Footer from '@/components/landing/sections/Footer';

const ArchitecturePage = () => {
  const layers = [
    {
      level: 'L0',
      name: 'Onboarding Engine',
      icon: Database,
      description: 'OAuth-first authentication, domain detection, and tool provisioning. Value in under 60 seconds.',
      components: [
        'Instant workspace hydration',
        'Auto-detect tool ecosystem',
        '3-phase guided onboarding',
      ],
      color: 'from-orange-500/20 to-orange-600/10',
    },
    {
      level: 'L1',
      name: 'Operations Workspace',
      icon: Layers,
      description: '15 reusable modules with role-adaptive navigation. Light, neutral, operations-first design.',
      components: [
        'Team, notes, and expansion views',
        'Calendar, tasks, docs, analytics',
        'Accounts, pipeline, risks, meetings',
      ],
      color: 'from-emerald-500/20 to-emerald-600/10',
    },
    {
      level: 'L2',
      name: 'Cognitive Layer',
      icon: Brain,
      description: 'Dark emerald overlay with 14 AI components. Insight and governance focused with HITL approval.',
      components: [
        'Full audit trail & evidence',
        'Next-best-action engine',
        'Risk predictions & health scores',
      ],
      color: 'from-teal-500/20 to-teal-600/10',
    },
    {
      level: 'L3',
      name: 'Backend Engine',
      icon: Server,
      description: '8-stage mandatory data pipeline, 6 specialized stores, dual-loop learning system.',
      components: [
        'Graph, vector & time-series stores',
        'Extractor → Validator → Sanity → Sectorizer',
        'Analyzer → Classifier → Filter → Refiner',
      ],
      color: 'from-purple-500/20 to-purple-600/10',
    },
  ];

  const modules = [
    'Home', 'Accounts', 'Pipeline', 'Risks', 'Meetings',
    'Analytics', 'Team', 'Docs', 'Tasks', 'Calendar',
    'Notes', 'Expansion', 'Integrations', 'Settings', 'Audit Log',
  ];

  const agents = [
    {
      name: 'Health Agent',
      description: 'Monitors account health signals across all connected tools',
    },
    {
      name: 'Risk Agent',
      description: 'Predicts churn probability with confidence scores and evidence',
    },
    {
      name: 'Growth Agent',
      description: 'Identifies expansion and upsell opportunities per account',
    },
    {
      name: 'Pipeline Agent',
      description: 'Forecasts deal outcomes and flags stalled opportunities',
    },
    {
      name: 'Meeting Agent',
      description: 'Extracts action items and sentiment from conversations',
    },
    {
      name: 'Docs Agent',
      description: 'Surfaces relevant documentation and knowledge articles',
    },
    {
      name: 'Strategy Agent',
      description: 'Generates playbook drafts and next-best-action plans',
    },
  ];

  const governanceFlow = [
    'AI Proposes',
    'Evidence Shown',
    'Human Reviews',
    'Approve / Reject',
    'Action Executes',
  ];

  const flows = [
    {
      id: 'flow-a',
      title: 'Flow A: Structured Tools',
      steps: ['Connectors', 'AI Loader', '8-Stage Normalizer', 'Spine Store', 'L1 Workspace'],
    },
    {
      id: 'flow-b',
      title: 'Flow B: Unstructured Content',
      steps: ['Docs & Uploads', 'Normalizer', 'Context Store', 'Spine Extractor', 'L1 Space'],
    },
    {
      id: 'flow-c',
      title: 'Flow C: AI Sessions',
      steps: ['Chat Sessions', 'MCP Connector', 'Triage Bot', 'Session Summary', 'L1 Workspace'],
    },
  ];

  const connectors = [
    'HubSpot', 'Salesforce', 'Airtable', 'Coda', 'Notion', 'Gmail', 'Outlook', 'Slack', 'File Uploads',
  ];

  return (
    <div className="min-h-screen bg-iw-bg">
      <Navigation />
      
      {/* Hero */}
      <section className="pt-32 pb-20 px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
                Product
              </span>
              <h1 className="mt-6 font-display font-bold text-4xl lg:text-5xl text-iw-text">
                A four-layer architecture
                <br />
                <span className="text-iw-accent">designed for clarity.</span>
              </h1>
              <p className="mt-6 text-lg text-iw-text-secondary">
                IntegrateWise cleanly separates operations from intelligence,
                with human governance woven into every layer.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <a href={APP_SIGNUP_URL}>
                  <Button className="bg-iw-accent text-iw-bg font-semibold px-6 py-5 btn-lift">
                    Start for free
                  </Button>
                </a>
                <Link to="/contact">
                  <Button variant="outline" className="border-white/20 text-iw-text hover:bg-white/5 px-6 py-5">
                    Book a demo
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-iw-accent/20 blur-3xl rounded-full" />
              <div className="relative glass-card rounded-2xl p-8">
                <div className="space-y-4">
                  {layers.map((layer) => (
                    <div 
                      key={layer.level}
                      className={`p-4 rounded-xl bg-gradient-to-r ${layer.color} border border-white/10`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-white/10">
                          <layer.icon className="w-5 h-5 text-iw-accent" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-iw-accent">{layer.level}</span>
                            <span className="text-white/30">|</span>
                            <span className="font-semibold text-iw-text">{layer.name}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Layers Detail */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display font-bold text-3xl text-iw-text text-center mb-16">
            The Four Layers
          </h2>
          <div className="space-y-8">
            {layers.map((layer) => (
              <div 
                key={layer.level}
                className={`p-8 rounded-2xl bg-gradient-to-br ${layer.color} border border-white/10`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-xl bg-white/10">
                        <layer.icon className="w-8 h-8 text-iw-accent" />
                      </div>
                      <div>
                        <span className="font-mono text-sm text-iw-accent">{layer.level}</span>
                        <h3 className="font-display font-semibold text-xl text-iw-text">{layer.name}</h3>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-2">
                    <p className="text-iw-text-secondary mb-4">{layer.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {layer.components.map((component, idx) => (
                        <span 
                          key={idx} 
                          className="px-3 py-1 rounded-full bg-white/10 text-sm text-iw-text"
                        >
                          {component}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workspace Modules */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
              Workspace Modules
            </span>
            <h2 className="mt-6 font-display font-bold text-3xl text-iw-text">
              15 reusable, composable modules
            </h2>
            <p className="mt-4 text-iw-text-secondary max-w-2xl mx-auto">
              Every module adapts to your role and department.
              Same component library, different context.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {modules.map((module) => (
              <div
                key={module}
                className="px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-iw-text text-sm"
              >
                {module}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Agents */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
              AI Agents
            </span>
            <h2 className="mt-6 font-display font-bold text-3xl text-iw-text">
              Seven agents that propose,
              <span className="text-iw-accent"> never auto-execute</span>
            </h2>
            <p className="mt-4 text-iw-text-secondary max-w-2xl mx-auto">
              Every agent surfaces insights with full evidence trails.
              Nothing happens without your explicit approval.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <div key={agent.name} className="p-6 rounded-xl glass-card border border-white/10">
                <h3 className="font-semibold text-iw-text mb-2">{agent.name}</h3>
                <p className="text-sm text-iw-text-secondary">{agent.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Governance */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-5xl mx-auto text-center">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Governance
          </span>
          <h2 className="mt-6 font-display font-bold text-3xl text-iw-text">
            Human-in-the-Loop by design
          </h2>
          <p className="mt-4 text-iw-text-secondary max-w-2xl mx-auto">
            Every AI-generated action passes through mandatory review and approval
            gates before execution.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {governanceFlow.map((step, index) => (
              <div key={step} className="flex items-center gap-3">
                <span className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-iw-text">
                  {step}
                </span>
                {index < governanceFlow.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-iw-accent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Pipelines */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
              Data Pipelines
            </span>
            <h2 className="mt-6 font-display font-bold text-3xl text-iw-text">
              Three core flows for every input
            </h2>
            <p className="mt-4 text-iw-text-secondary max-w-2xl mx-auto">
              Tool data, document content, and AI sessions each follow a governed path to the Spine.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {flows.map((flow) => (
              <div key={flow.id} className="glass-card border border-white/10 rounded-xl p-6">
                <h3 className="text-iw-accent font-semibold mb-4">{flow.title}</h3>
                <div className="space-y-2">
                  {flow.steps.map((step) => (
                    <div key={step} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-iw-text">
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto text-center">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Integrations
          </span>
          <h2 className="mt-6 font-display font-bold text-3xl text-iw-text">
            Connect your ecosystem
          </h2>
          <p className="mt-4 text-iw-text-secondary max-w-2xl mx-auto">
            Normalize data from your existing stack into one governed cognitive operating layer.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {connectors.map((connector) => (
              <div key={connector} className="px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-sm text-iw-text">
                {connector}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex p-3 rounded-xl bg-iw-accent/20 mb-6">
            <ShieldCheck className="w-6 h-6 text-iw-accent" />
          </div>
          <h2 className="font-display font-bold text-3xl lg:text-4xl text-iw-text">
            See it in action
          </h2>
          <p className="mt-4 text-iw-text-secondary max-w-2xl mx-auto">
            Get a personalized demo of IntegrateWise for your team and use case.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <a href={APP_SIGNUP_URL}>
              <Button size="lg" className="bg-iw-accent text-iw-bg font-semibold px-8 py-6 btn-lift">
                Start for free
              </Button>
            </a>
            <Link to="/contact">
              <Button variant="outline" size="lg" className="border-white/20 text-iw-text hover:bg-white/5 px-8 py-6">
                Book a demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ArchitecturePage;
