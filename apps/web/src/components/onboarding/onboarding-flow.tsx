import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, Briefcase, Users, Code, Headphones, Megaphone, Rocket, MoreHorizontal,
  Building2, Target, BarChart3, MessageSquare, Activity, Layers, PieChart, DollarSign,
  Smile, Clock, Settings, Sparkles, Calendar, Check, ArrowRight
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { type CTXEnum, type OrgType } from "../spine/types";

interface OnboardingFlowProps {
  onComplete: (data: {
    userName: string;
    role: string;
    activeCtx: CTXEnum;
    connectedApps: string[];
    orgType: OrgType;
  }) => void;
}

const STEPS = [
  { id: "identity", label: "Identity" },
  { id: "work-objects", label: "Work Objects" },
  { id: "work-style", label: "Work Style" }
];

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  
  // Identity State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState("");
  const [workSetup, setWorkSetup] = useState("");
  const [industry, setIndustry] = useState("");

  // Work Objects State
  const [mainEntity, setMainEntity] = useState("");
  const [progressMetrics, setProgressMetrics] = useState<string[]>([]);

  // Work Style State
  const [connectedApps, setConnectedApps] = useState<string[]>([]);
  const [dayStart, setDayStart] = useState("");

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      window.scrollTo(0, 0);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    // Map role to CTXEnum
    let activeCtx: CTXEnum = "CTX_BIZOPS";
    if (role === "Customer Success") activeCtx = "CTX_CS";
    if (role === "Sales / Rev Ops") activeCtx = "CTX_SALES";
    if (role === "Project Mgmt") activeCtx = "CTX_PM";
    if (role === "Product / Eng") activeCtx = "CTX_TECH";
    if (role === "Support") activeCtx = "CTX_SUPPORT";
    if (role === "Marketing") activeCtx = "CTX_MARKETING";

    // Map main entity to OrgType
    let orgType: OrgType = "PRODUCT";
    if (mainEntity === "Accounts / Clients" || mainEntity === "Tickets / Cases") orgType = "SERVICES";
    if (mainEntity === "Projects / Workstreams") orgType = "HYBRID";

    onComplete({
      userName: `${firstName} ${lastName}`.trim() || "Nirmal Price",
      role: role || "Founder / Solo",
      activeCtx,
      connectedApps: connectedApps.length > 0 ? connectedApps : ["slack", "hubspot"],
      orgType,
    });
  };

  const toggleMetric = (metric: string) => {
    setProgressMetrics(prev => 
      prev.includes(metric) ? prev.filter(m => m !== metric) : [...prev, metric]
    );
  };

  const toggleApp = (app: string) => {
    setConnectedApps(prev => 
      prev.includes(app) ? prev.filter(a => a !== app) : [...prev, app]
    );
  };

  return (
    <div className="dark min-h-screen bg-background flex items-center justify-center py-12 px-4 font-sans text-muted-foreground">
      <div className="w-full max-w-[640px] bg-card rounded-3xl border border-border shadow-2xl overflow-hidden">
        
        {/* Header Tabs */}
        <div className="px-8 pt-8 pb-4 border-b border-border flex items-center gap-6">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex flex-col gap-2">
              <div className={`text-[13px] font-medium transition-colors flex items-center gap-2 ${
                i === step ? "text-primary" : i < step ? "text-primary/70" : "text-muted-foreground"
              }`}>
                {i < step && <Check className="w-3.5 h-3.5" />}
                {i === step && <div className="w-4 h-4 rounded-full border border-primary flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                </div>}
                {s.label}
              </div>
            </div>
          ))}
          <div className="ml-auto text-[11px] font-semibold text-slate-500">
            {step + 1} of {STEPS.length}
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10">
                
                {/* Identity Form */}
                <div className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">Let's personalise your workspace.</h2>
                    <p className="text-slate-400 text-[15px]">What's your name and what do you do?</p>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex-1 space-y-2">
                      <label className="text-[13px] text-slate-400">First name</label>
                      <Input 
                        value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="e.g. Nirmal"
                        className="bg-muted border-border h-12 text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50 text-foreground rounded-xl"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="text-[13px] text-slate-400">Last name</label>
                      <Input 
                        value={lastName} onChange={e => setLastName(e.target.value)} placeholder="e.g. Price"
                        className="bg-muted border-border h-12 text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50 text-foreground rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[13px] text-slate-400 block mb-2">What best describes your role?</label>
                    <div className="grid grid-cols-4 gap-3">
                      {[
                        { id: "Customer Success", icon: User },
                        { id: "Sales / Rev Ops", icon: Briefcase },
                        { id: "Project Mgmt", icon: Users },
                        { id: "Product / Eng", icon: Code },
                        { id: "Support", icon: Headphones },
                        { id: "Marketing", icon: Megaphone },
                        { id: "Founder / Solo", icon: Rocket },
                        { id: "Other", icon: MoreHorizontal },
                      ].map(r => (
                        <button
                          key={r.id} onClick={() => setRole(r.id)}
                          className={`flex flex-col items-center justify-center gap-2 h-[84px] rounded-2xl border transition-all ${
                            role === r.id ? "bg-primary/10 border-primary text-primary" : "bg-transparent border-border text-muted-foreground hover:bg-white/5"
                          }`}
                        >
                          <r.icon className="w-5 h-5" />
                          <span className="text-[11px] font-medium px-2 text-center leading-tight">{r.id}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* Team Setup */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-1 tracking-tight">How do you work?</h3>
                    <p className="text-slate-400 text-[13px]">This helps us set up your workspace permissions.</p>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { id: "Just me", desc: "Solo — I manage my own workspace", icon: User },
                      { id: "Part of a team", desc: "I share work with others", icon: Users },
                      { id: "I manage a team", desc: "I oversee others and need visibility", icon: Briefcase },
                    ].map(w => (
                      <button
                        key={w.id} onClick={() => setWorkSetup(w.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                          workSetup === w.id ? "bg-primary/10 border-primary" : "bg-muted border-transparent hover:border-white/10"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${workSetup === w.id ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"}`}>
                          <w.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className={`text-[15px] font-semibold ${workSetup === w.id ? "text-primary" : "text-foreground"}`}>{w.id}</div>
                          <div className="text-[13px] text-slate-500">{w.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10">
                
                {/* Main Entity */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">What's the main thing you manage?</h2>
                    <p className="text-slate-400 text-[15px]">We'll call these your primary workspace entities.</p>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { id: "Accounts / Clients", desc: "Companies or clients I'm responsible for", icon: Building2 },
                      { id: "Projects / Workstreams", desc: "Active projects I'm running or part of", icon: Target },
                      { id: "Deals / Opportunities", desc: "Pipeline I'm working to close", icon: BarChart3 },
                      { id: "Tickets / Cases", desc: "Support requests or issues to resolve", icon: MessageSquare },
                    ].map(e => (
                      <button
                        key={e.id} onClick={() => setMainEntity(e.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                          mainEntity === e.id ? "bg-primary/10 border-primary" : "bg-muted border-transparent hover:border-white/10"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${mainEntity === e.id ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"}`}>
                          <e.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className={`text-[15px] font-semibold ${mainEntity === e.id ? "text-primary" : "text-foreground"}`}>{e.id}</div>
                          <div className="text-[13px] text-slate-500">{e.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* Progress Tracking */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-1 tracking-tight">How do you track progress?</h3>
                    <p className="text-slate-400 text-[13px]">Select all that apply.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      "Health score / status", "Stage or phase", 
                      "% completion or milestones", "Revenue / ARR / deal value",
                      "Activity level", "NPS / satisfaction score",
                      "SLA / response time", "Custom metric"
                    ].map(m => (
                      <button
                        key={m} onClick={() => toggleMetric(m)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
                          progressMetrics.includes(m) ? "bg-primary/10 border-primary text-primary" : "bg-transparent border-border text-muted-foreground hover:bg-white/5"
                        }`}
                      >
                        <span className="text-[13px] font-medium">{m}</span>
                        {progressMetrics.includes(m) && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10">
                
                {/* Connect Tools */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">Connect your tools</h2>
                    <p className="text-slate-400 text-[15px]">We'll pull relevant data in automatically.</p>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "gmail", name: "Gmail", letter: "G" },
                      { id: "outlook", name: "Outlook", letter: "O" },
                      { id: "slack", name: "Slack", letter: "S" },
                      { id: "teams", name: "Microsoft Teams", letter: "M" },
                      { id: "calendar", name: "Google Calendar", letter: "G" },
                      { id: "notion", name: "Notion", letter: "N" },
                      { id: "drive", name: "Google Drive", letter: "G" },
                      { id: "github", name: "GitHub", letter: "G" },
                      { id: "hubspot", name: "HubSpot", letter: "H" },
                      { id: "salesforce", name: "Salesforce", letter: "S" },
                      { id: "zoom", name: "Zoom", letter: "Z" },
                      { id: "figma", name: "Figma", letter: "F" },
                    ].map(app => (
                      <button
                        key={app.id} onClick={() => toggleApp(app.id)}
                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                          connectedApps.includes(app.id) ? "bg-primary/10 border-primary" : "bg-transparent border-border hover:bg-white/5"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold ${
                          connectedApps.includes(app.id) ? "bg-primary text-primary-foreground" : "bg-white/10 text-muted-foreground"
                        }`}>
                          {app.letter}
                        </div>
                        <span className={`text-[13px] font-medium ${connectedApps.includes(app.id) ? "text-primary" : "text-muted-foreground"}`}>
                          {app.name}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[12px] text-slate-500 pt-2">You can add more integrations later from Settings.</p>
                </div>

                <hr className="border-white/5" />

                {/* Day Start */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-1 tracking-tight">How does your day start?</h3>
                    <p className="text-slate-400 text-[13px]">What do you want to see first when you open your workspace?</p>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { id: "My AI Briefing", desc: "Tell me what matters today — urgent first", icon: Sparkles },
                      { id: "My Tasks", desc: "Show me exactly what I need to do today", icon: Target },
                      { id: "My Calendar", desc: "What meetings and deadlines are coming up", icon: Calendar },
                      { id: "My Entities", desc: "Jump straight into my accounts/projects", icon: Building2 },
                    ].map(d => (
                      <button
                        key={d.id} onClick={() => setDayStart(d.id)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left ${
                          dayStart === d.id ? "bg-primary/10 border-primary" : "bg-muted border-transparent hover:border-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dayStart === d.id ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"}`}>
                            <d.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <div className={`text-[15px] font-semibold ${dayStart === d.id ? "text-primary" : "text-foreground"}`}>{d.id}</div>
                            <div className="text-[13px] text-slate-500">{d.desc}</div>
                          </div>
                        </div>
                        {dayStart === d.id && <Check className="w-5 h-5 text-primary mr-2" />}
                      </button>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 border-t border-border flex items-center justify-between bg-card">
          <button 
            onClick={() => setStep(Math.max(0, step - 1))}
            className={`text-[14px] font-medium text-slate-400 hover:text-white transition-colors px-4 py-2 ${step === 0 ? "opacity-0 pointer-events-none" : ""}`}
          >
            ← Back
          </button>
          
          <Button 
            onClick={handleNext}
            className="h-11 px-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-[14px] shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            {step === STEPS.length - 1 ? "Complete Setup" : "Continue"} 
            {step < STEPS.length - 1 && <ArrowRight className="w-4 h-4 ml-1.5" />}
          </Button>
        </div>

      </div>
    </div>
  );
}
