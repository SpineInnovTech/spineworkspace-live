import {
  Shield,
  Zap,
  ArrowRight,
  BookOpen,
  Layers,
  GitBranch,
  ArrowLeft,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { LogoWithText } from "./landing/logo";

interface AppOverviewPageProps {
  onNavigateToWorkspace: () => void;
  onLogout: () => void;
}

export function AppOverviewPage({ onNavigateToWorkspace, onLogout }: AppOverviewPageProps) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-emerald-500/30">
      {/* Minimal Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border h-16 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <LogoWithText inverted markSize={36} textSize="text-lg" />
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={onLogout}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Logout
          </button>
          <button
            onClick={onNavigateToWorkspace}
            className="h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          >
            Go to workspace <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {/* 1. Hero */}
        <section className="py-24 px-6 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <div className="absolute top-[-100%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
              Welcome to IntegrateWise.
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              One system that connects your tools, your documents, and your decisions.{" "}
              <span className="text-emerald-500 font-semibold">AI proposes; you decide.</span>
            </p>
            <button
              onClick={onNavigateToWorkspace}
              className="h-12 px-8 bg-foreground hover:bg-muted-foreground text-background text-base font-bold rounded-xl transition-colors"
            >
              Enter Workspace
            </button>
          </div>
        </section>

        {/* 2. How it works (detailed) */}
        <section className="py-20 px-6 bg-card/30 border-y border-border">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight mb-4">How it works</h2>
              <p className="text-muted-foreground text-lg">
                Your tools & data, documents & knowledge, and conversations & memory feed one
                decision context.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Connect",
                  icon: GitBranch,
                  desc: "We ingest and map your fragmented tools (CRM, billing, support) into a single, unified Data Spine.",
                },
                {
                  title: "Propose",
                  icon: Zap,
                  desc: "Context-aware AI analyzes signals, identifies risks, and proposes concrete actions in your workspace.",
                },
                {
                  title: "Learn",
                  icon: BookOpen,
                  desc: "Every time you approve or reject a proposal, the system learns your business logic and improves.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="bg-background border border-border rounded-2xl p-8 shadow-sm hover:border-emerald-500/30 transition-colors"
                >
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center mb-6">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Architecture */}
        <section className="py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight mb-12 text-center">
              Platform Architecture
            </h2>
            <div className="bg-card border border-border rounded-3xl p-8 md:p-12 overflow-hidden relative">
              <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px]" />

              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                  <div>
                    <h4 className="text-emerald-500 font-semibold mb-2 flex items-center gap-2">
                      <Layers className="w-5 h-5" /> Layer 1: Data Spine
                    </h4>
                    <p className="text-muted-foreground">
                      Connected tools become one source of truth. Raw data is normalized into
                      business entities (Accounts, Projects, Users).
                    </p>
                  </div>
                  <div>
                    <h4 className="text-emerald-500 font-semibold mb-2 flex items-center gap-2">
                      <BookOpen className="w-5 h-5" /> Layer 2: Knowledge Base
                    </h4>
                    <p className="text-muted-foreground">
                      Documents and files become searchable context. The system knows your policies,
                      SLAs, and historical decisions.
                    </p>
                  </div>
                  <div>
                    <h4 className="text-emerald-500 font-semibold mb-2 flex items-center gap-2">
                      <Zap className="w-5 h-5" /> Layer 3: Cognitive Engine
                    </h4>
                    <p className="text-muted-foreground">
                      AI sessions and memory. The system remembers past workflows, auto-detects
                      schema drift, and flags anomalies.
                    </p>
                  </div>
                </div>

                <div className="bg-background/50 border border-border p-6 rounded-2xl flex flex-col gap-4">
                  <div className="p-4 bg-card rounded-xl text-center text-sm font-medium border border-border">
                    Tools & Data
                  </div>
                  <div className="flex justify-center text-emerald-500/50">↓</div>
                  <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-xl text-center font-bold border border-emerald-500/20">
                    AI Context Engine
                  </div>
                  <div className="flex justify-center text-emerald-500/50">↓</div>
                  <div className="p-4 bg-card rounded-xl text-center text-sm font-medium border border-border flex items-center justify-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-500" /> Human Approval
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Human in the loop */}
        <section className="py-24 px-6 bg-card/30 border-y border-border">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight mb-6">
              Nothing executes without your approval.
            </h2>
            <p className="text-xl text-muted-foreground mb-12">
              Recommendations appear in your workspace. You review the evidence. You approve or
              reject. The system learns from your decisions and maintains a full audit trail.
            </p>

            <div className="bg-background border border-border rounded-2xl p-6 text-left shadow-lg max-w-2xl mx-auto">
              <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
                <span className="font-semibold">Pending Review: Churn Risk</span>
                <span className="text-xs bg-amber-500/20 text-amber-500 px-2 py-1 rounded-md font-bold">
                  High Priority
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                Acme Corp's usage dropped by 40% and a P1 ticket has been open for 3 days. Recommend
                escalating to VP of Success and pausing upcoming invoice.
              </p>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg transition-colors">
                  Approve & Execute
                </button>
                <button className="px-4 py-2 bg-secondary hover:bg-secondary/80 text-foreground text-sm font-bold rounded-lg transition-colors">
                  Reject
                </button>
                <button className="px-4 py-2 text-muted-foreground text-sm font-bold ml-auto hover:text-foreground transition-colors">
                  View Evidence →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Proofs and evidence */}
        <section className="py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight mb-12 text-center">
              Trust & Security
            </h2>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-card border border-border p-8 rounded-2xl">
                <Lock className="w-8 h-8 text-emerald-500 mb-4" />
                <h3 className="text-xl font-bold mb-4">Enterprise Grade Security</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> AES-256
                    Encryption at rest and in transit
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> Granular
                    Role-Based Access Control (RBAC)
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> Immutable Audit
                    Trails for all AI actions
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> SOC2 Type II
                    compliance ready
                  </li>
                </ul>
              </div>

              <div className="bg-card border border-border p-8 rounded-2xl flex flex-col justify-center">
                <h3 className="text-xl font-bold mb-6">Proven Outcomes</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="text-4xl font-black text-emerald-500 mb-2">40%</div>
                    <div className="text-sm text-muted-foreground">
                      Lower cost than legacy ERP integrations
                    </div>
                  </div>
                  <div>
                    <div className="text-4xl font-black text-emerald-500 mb-2">2.5x</div>
                    <div className="text-sm text-muted-foreground">
                      Faster decision cycles across departments
                    </div>
                  </div>
                </div>
                <div className="mt-8 p-4 bg-background rounded-xl border border-border text-sm italic text-muted-foreground">
                  "Every recommendation in your workspace is traceable. You can always see the
                  evidence and decision log in your Work views."
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. How we differ */}
        <section className="py-24 px-6 bg-emerald-950 text-white">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight mb-12 text-center text-emerald-50">
              Category Positioning
            </h2>

            <div className="space-y-4">
              {[
                { type: "Automation tools (Zapier)", desc: "Move data from A to B." },
                { type: "CRMs (Salesforce)", desc: "Store records of the past." },
                { type: "AI Agents", desc: "Attempt tasks blindly on their own." },
                {
                  type: "IntegrateWise",
                  desc: "Creates understanding, proposes contextually, waits for human approval.",
                  highlight: true,
                },
              ].map((row, i) => (
                <div
                  key={i}
                  className={`flex flex-col md:flex-row md:items-center justify-between p-6 rounded-2xl ${row.highlight ? "bg-emerald-600 shadow-xl border border-emerald-500" : "bg-emerald-900/50 border border-emerald-800"}`}
                >
                  <div
                    className={`font-bold text-lg mb-2 md:mb-0 ${row.highlight ? "text-white" : "text-emerald-200"}`}
                  >
                    {row.type}
                  </div>
                  <div
                    className={`md:w-1/2 ${row.highlight ? "text-emerald-50 font-medium" : "text-emerald-400"}`}
                  >
                    {row.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Footer CTA */}
        <section className="py-32 px-6 text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-8">
            Ready to step into your workspace?
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onNavigateToWorkspace}
              className="h-12 px-8 bg-emerald-600 hover:bg-emerald-700 text-white text-base font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] flex items-center gap-2"
            >
              Go to workspace <ArrowRight className="w-5 h-5" />
            </button>
            <button className="h-12 px-8 bg-secondary hover:bg-secondary/80 text-foreground text-base font-bold rounded-xl transition-colors">
              Read Documentation
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
