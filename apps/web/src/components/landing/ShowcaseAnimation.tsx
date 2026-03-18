import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Brain,
  Zap,
  Shield,
  CheckCircle2,
  Layers,
  Package,
  MessageSquare,
  Sparkles,
  BarChart3,
  RefreshCw,
  ChevronRight,
  UserCircle,
  Activity,
  Network,
  X,
  Send,
  Play,
} from "lucide-react";

const STEPS = [
  { id: "think", label: "Intelligence observes", icon: Brain, color: "var(--iw-primary)" },
  { id: "govern", label: "You decide (Govern)", icon: Shield, color: "var(--iw-pink)" },
  { id: "act", label: "System executes", icon: Zap, color: "#10B981" },
];

export function ShowcaseAnimation() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="relative w-full max-w-5xl mx-auto mt-20">
      <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-[32px] overflow-hidden border border-slate-200 bg-white shadow-2xl">
        {/* Browser Top Bar */}
        <div className="h-12 bg-slate-50 border-b border-slate-200 flex items-center px-6 gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-slate-300" />
            <div className="w-3 h-3 rounded-full bg-slate-300" />
            <div className="w-3 h-3 rounded-full bg-slate-300" />
          </div>
          <div className="mx-auto bg-white border border-slate-200 rounded-lg text-[10px] text-slate-400 px-12 py-1.5 font-medium tracking-tight">
            app.integratewise.ai
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="flex h-full bg-white relative">
          {/* Mock Sidebar */}
          <div className="w-16 sm:w-56 border-r border-slate-100 bg-slate-50/50 p-4 shrink-0 transition-all duration-500">
            <div className="h-4 w-24 bg-slate-200 rounded-full mb-8 hidden sm:block" />
            <div className="w-8 h-8 bg-slate-300 rounded-lg sm:hidden mb-8 mx-auto" />

            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg ${i === 1 ? "bg-iw-primary/10" : "bg-slate-200/50"}`}
                  />
                  <div
                    className={`h-2 flex-1 bg-slate-200 rounded-full hidden sm:block ${i === 1 ? "w-16" : "w-24"}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 p-6 sm:p-10 relative overflow-hidden">
            <header className="flex items-center justify-between mb-8">
              <div className="space-y-2">
                <div className="h-6 w-48 bg-slate-100 rounded-lg" />
                <div className="h-3 w-32 bg-slate-50 rounded-lg" />
              </div>
              <div className="flex gap-2">
                <div className="w-24 h-8 bg-slate-100 rounded-lg" />
                <div className="w-8 h-8 bg-slate-100 rounded-lg" />
              </div>
            </header>

            {/* Dashboard Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="h-28 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
                >
                  <div className="h-3 w-16 bg-slate-100 rounded-full mb-3" />
                  <div className="h-6 w-24 bg-slate-50 rounded-full" />
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="h-64 rounded-3xl border border-slate-100 bg-white shadow-sm p-6 relative"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-slate-400" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-slate-100 rounded-full" />
                  <div className="h-2 w-48 bg-slate-50 rounded-full" />
                </div>
              </div>
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4 pt-4 border-t border-slate-50">
                    <div className="w-8 h-8 rounded-full bg-slate-100" />
                    <div className="h-3 flex-1 bg-slate-50 rounded-full" />
                    <div className="h-3 w-12 bg-slate-100 rounded-full" />
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Step-based Overlay: The Intelligence Loop */}
            <AnimatePresence>
              {currentStep > 0 && (
                <motion.div
                  initial={{ x: 400, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 400, opacity: 0 }}
                  transition={{ type: "spring", damping: 20 }}
                  className="absolute top-6 right-6 bottom-6 w-72 sm:w-80 bg-white border border-slate-200 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-3xl z-20 flex flex-col overflow-hidden"
                >
                  {/* Drawer Header */}
                  <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-iw-primary flex items-center justify-center text-white">
                        <Brain className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[11px] font-black tracking-tight leading-none mb-1">
                          INTELLIGENCE
                        </div>
                        <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                          Active loop
                        </div>
                      </div>
                    </div>
                    <X className="w-4 h-4 text-slate-300" />
                  </div>

                  {/* Drawer Content */}
                  <div className="flex-1 p-5 overflow-hidden">
                    {/* Step 1: Think */}
                    <AnimatePresence mode="wait">
                      {currentStep === 1 && (
                        <motion.div
                          key="think"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="space-y-4"
                        >
                          <div className="flex gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                              <Package className="w-3 h-3 text-slate-400" />
                            </div>
                            <div className="p-3 bg-slate-50 rounded-2xl rounded-tl-none text-[12px] text-slate-600 leading-relaxed font-medium">
                              Analyzing{" "}
                              <span className="text-iw-primary font-bold">Renewal Risk</span> for
                              Acme Corp.
                            </div>
                          </div>
                          <div className="space-y-3 pt-2">
                            <div className="flex items-center gap-3">
                              <div className="w-1 h-8 rounded-full bg-iw-primary" />
                              <div className="text-[10px] text-slate-400 font-bold">
                                Salesforce: Support usage down 40%
                                <br />
                                Zendesk: 3 P1 tickets escalated
                              </div>
                            </div>
                            <motion.div
                              animate={{ opacity: [0.5, 1, 0.5] }}
                              transition={{ repeat: Infinity, duration: 2 }}
                              className="h-12 border-2 border-dashed border-slate-100 rounded-xl flex items-center justify-center"
                            >
                              <span className="text-[10px] text-slate-300 font-bold">
                                REASONING THROUGH CONTEXT...
                              </span>
                            </motion.div>
                          </div>
                        </motion.div>
                      )}

                      {/* Step 2: Govern */}
                      {currentStep === 2 && (
                        <motion.div
                          key="govern"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="space-y-4"
                        >
                          <div className="bg-iw-pink/5 border border-iw-pink/10 p-4 rounded-2xl">
                            <div className="flex items-center gap-2 mb-3">
                              <Shield className="w-4 h-4 text-iw-pink" />
                              <span className="text-[11px] font-black text-iw-pink uppercase tracking-tighter">
                                Proposed Action
                              </span>
                            </div>
                            <p className="text-[13px] font-bold text-slate-800 leading-snug mb-4">
                              Trigger "High Risk" Playbook & Notify Account Team via Slack.
                            </p>
                            <div className="flex gap-2">
                              <button className="flex-1 h-9 rounded-xl bg-iw-pink text-white text-[11px] font-black flex items-center justify-center gap-1.5 shadow-lg shadow-iw-pink/20">
                                APPROVE <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                              <button className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="text-[9px] text-slate-400 font-bold mb-1">
                              ALIGNMENT SCORE
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 flex-1 bg-slate-200 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: "94%" }}
                                  className="h-full bg-iw-primary"
                                />
                              </div>
                              <span className="text-[10px] font-black">94%</span>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Step 3: Act */}
                      {currentStep === 3 && (
                        <motion.div
                          key="act"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex flex-col items-center justify-center h-full py-10"
                        >
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                            className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-[#10B981] flex items-center justify-center mb-6"
                          >
                            <Zap className="w-6 h-6 text-[#10B981]" />
                          </motion.div>
                          <h4 className="text-base font-black text-slate-800 mb-1 uppercase tracking-tight">
                            Loop Closing
                          </h4>
                          <p className="text-[11px] text-slate-400 font-medium text-center px-4 mb-6">
                            Slack channel created · Task assigned in Jira · CRM status updated
                          </p>
                          <div className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 flex items-center gap-3">
                            <div className="w-6 h-6 rounded-lg bg-white shadow-sm flex items-center justify-center">
                              <RefreshCw className="w-3 h-3 text-slate-400" />
                            </div>
                            <div className="text-[9px] font-mono text-slate-500 truncate">
                              POST /api/v1/slack/channels.create
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Drawer Footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                    <div className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] text-slate-300 font-medium italic">
                      Ask about this context...
                    </div>
                    <div className="w-8 h-8 bg-slate-200 rounded-xl flex items-center justify-center text-white">
                      <Send className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Pulse Signal (Visualizing Unified Intelligence Layer connection) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <svg className="w-full h-full opacity-10">
                <motion.circle
                  cx="50%"
                  cy="50%"
                  r="0"
                  animate={{ r: [0, 500], opacity: [0.5, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  fill="none"
                  stroke="var(--iw-primary)"
                  strokeWidth="2"
                />
                <motion.circle
                  cx="50%"
                  cy="50%"
                  r="0"
                  animate={{ r: [0, 400], opacity: [0.5, 0] }}
                  transition={{ repeat: Infinity, duration: 4, delay: 1 }}
                  fill="none"
                  stroke="var(--iw-pink)"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Control Labels */}
      <div className="flex justify-center gap-10 mt-12 overflow-x-auto pb-4 px-6 no-scrollbar">
        {STEPS.map((step, i) => (
          <button
            key={i}
            onClick={() => {
              setCurrentStep(i + 1);
              setIsPlaying(false);
            }}
            className={`flex items-center gap-3 group transition-all shrink-0 ${currentStep === i + 1 ? "opacity-100 scale-105" : "opacity-40 hover:opacity-60"}`}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-white border-2 overflow-hidden shadow-sm"
              style={{ borderColor: currentStep === i + 1 ? step.color : "transparent" }}
            >
              <step.icon
                className={`w-5 h-5 ${currentStep === i + 1 ? "" : "text-slate-400 transition-colors"}`}
                style={{ color: currentStep === i + 1 ? step.color : undefined }}
              />
            </div>
            <div className="text-left">
              <div className="font-black text-[13px] uppercase tracking-tighter leading-none mb-1 group-hover:text-slate-900 transition-colors">
                Step 0{i + 1}
              </div>
              <div className="text-[11px] text-slate-400 font-bold whitespace-nowrap">
                {step.label}
              </div>
            </div>
          </button>
        ))}
        {!isPlaying && (
          <button
            onClick={() => setIsPlaying(true)}
            className="flex items-center gap-2 pl-6 ml-6 border-l border-slate-200 text-slate-400 hover:text-primary transition-colors italic text-xs font-bold"
          >
            <Play className="w-3 h-3 fill-current" /> Auto-play
          </button>
        )}
      </div>

      {/* Floating Indicators */}
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-iw-primary/5 rounded-full blur-[60px] pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-iw-pink/5 rounded-full blur-[60px] pointer-events-none" />
    </div>
  );
}
