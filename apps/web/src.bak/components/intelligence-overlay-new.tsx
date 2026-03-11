import { useState, useEffect, useRef, Suspense, lazy } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Network,
  Target,
  Brain,
  Layers,
  Zap,
  CheckCircle,
  ShieldCheck,
  RefreshCw,
  History,
  Settings,
  UserCircle,
  X,
  MessageSquare,
  Send,
  Loader2,
  Eye,
  GanttChart,
  RotateCcw,
  Workflow,
  BookOpen,
  Activity,
  FileSearch,
  Database,
  Shield,
} from "lucide-react";
import { Button } from "./ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import { type CTXEnum, type L2Component } from "./spine/types";

import {
  SpinePanel,
  KnowledgePanel,
  SignalsPanel,
  EvidencePanel,
  AuditPanel,
  MemoryPanel,
  ContextPanel,
  ThinkPanel,
  PolicyPanel,
  CorrectRedoPanel,
  WorkflowsPanel,
  ProactiveTwinPanel,
} from "./cognitive/panels";

interface IntelligenceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  activeCtx: CTXEnum;
}

const L2_COMPONENTS: { id: L2Component; label: string; icon: any }[] = [
  { id: "SpineUI", label: "Truth", icon: Network },
  { id: "ContextUI", label: "Context", icon: Target },
  { id: "KnowledgeUI", label: "IQ Hub", icon: Brain },
  { id: "Evidence Drawer", label: "Evidence", icon: Layers },
  { id: "Signals", label: "Signals", icon: Zap },
  { id: "Think", label: "Think Engine", icon: MessageSquare },
  { id: "Act", label: "Act", icon: CheckCircle },
  { id: "HITL", label: "Approval", icon: UserCircle },
  { id: "Govern", label: "Governance", icon: ShieldCheck },
  { id: "Adjust", label: "Adjust", icon: RefreshCw },
  { id: "Repeat", label: "Loop", icon: RefreshCw },
  { id: "Audit Trail", label: "Audit", icon: History },
  { id: "Agent Config", label: "Agents", icon: Settings },
  { id: "Digital Twin", label: "Twin", icon: Network },
];

export function IntelligenceOverlay({ isOpen, onClose, activeCtx }: IntelligenceOverlayProps) {
  const [activeTab, setActiveTab] = useState<L2Component>("Think");

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-[60] backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 h-[85vh] bg-background border-t border-border shadow-2xl z-[70] flex flex-col rounded-t-3xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Intelligence Engine</h2>
                  <p className="text-xs text-muted-foreground tracking-tight">{activeCtx} • Cmd/Ctrl+J to close</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full" aria-label="Close intelligence overlay">
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as L2Component)} className="flex-1 flex flex-col">
                <div className="border-b bg-background/50 sticky top-0 z-10">
                  <ScrollArea className="w-full whitespace-nowrap">
                    <TabsList className="h-12 bg-transparent gap-1 px-4">
                      {L2_COMPONENTS.map((comp) => (
                        <TabsTrigger
                          key={comp.id}
                          value={comp.id}
                          className="px-4 py-2 rounded-none border-b-2 border-transparent data-[state=active]:border-[#0EA5E9] data-[state=active]:text-[#0EA5E9] data-[state=active]:bg-transparent data-[state=active]:shadow-none flex items-center gap-2 text-xs font-semibold"
                        >
                          <comp.icon className="w-4 h-4" />
                          {comp.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </ScrollArea>
                </div>

                <div className="flex-1 overflow-hidden">
                  <TabsContent value="Think" className="mt-0 h-full overflow-auto">
                    <ThinkView activeCtx={activeCtx} />
                  </TabsContent>
                  <TabsContent value="SpineUI" className="mt-0 h-full overflow-auto">
                    <SpinePanel />
                  </TabsContent>
                  <TabsContent value="ContextUI" className="mt-0 h-full overflow-auto">
                    <ContextPanel />
                  </TabsContent>
                  <TabsContent value="KnowledgeUI" className="mt-0 h-full overflow-auto">
                    <KnowledgePanel />
                  </TabsContent>
                  <TabsContent value="Evidence Drawer" className="mt-0 h-full overflow-auto">
                    <EvidencePanel />
                  </TabsContent>
                  <TabsContent value="Signals" className="mt-0 h-full overflow-auto">
                    <SignalsPanel />
                  </TabsContent>
                  <TabsContent value="Act" className="mt-0 h-full overflow-auto">
                    <SimpleView title="Act Surface" description="Approved actions and execution pipeline. Actions flow through Think → Govern → Act." />
                  </TabsContent>
                  <TabsContent value="HITL" className="mt-0 h-full overflow-auto">
                    <SimpleView title="HITL Approval Queue" description="Review, approve, or reject recommended actions. All AI actions require human approval." />
                  </TabsContent>
                  <TabsContent value="Govern" className="mt-0 h-full overflow-auto">
                    <PolicyPanel />
                  </TabsContent>
                  <TabsContent value="Adjust" className="mt-0 h-full overflow-auto">
                    <CorrectRedoPanel />
                  </TabsContent>
                  <TabsContent value="Repeat" className="mt-0 h-full overflow-auto">
                    <WorkflowsPanel />
                  </TabsContent>
                  <TabsContent value="Audit Trail" className="mt-0 h-full overflow-auto">
                    <AuditPanel />
                  </TabsContent>
                  <TabsContent value="Agent Config" className="mt-0 h-full overflow-auto">
                    <SimpleView title="Agent Configuration" description="Configure AI agent behaviors, autonomy levels, and domain specializations." />
                  </TabsContent>
                  <TabsContent value="Digital Twin" className="mt-0 h-full overflow-auto">
                    <ProactiveTwinPanel />
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SimpleView({ title, description }: { title: string; description: string }) {
  return (
    <div className="h-full flex items-center justify-center text-center">
      <div className="max-w-lg space-y-3">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function ThinkView({ activeCtx }: { activeCtx: string }) {
  const [messages, setMessages] = useState<any[]>([
    { role: "assistant", content: `I am analyzing ${activeCtx}. What should we decide next?` },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    await new Promise((res) => setTimeout(res, 700));
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: `Got it. I mapped "${input}" to the current context and prepared next actions.` },
    ]);
    setLoading(false);
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div ref={scrollRef} className="flex-1 overflow-auto space-y-4 pr-2">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "assistant" && (
              <div className="w-8 h-8 rounded-lg bg-[#3F5185] flex items-center justify-center text-white shrink-0 mt-1">
                <Brain className="w-4 h-4" />
              </div>
            )}
            <div className={`p-4 rounded-2xl text-sm leading-relaxed max-w-[80%] ${m.role === "user" ? "bg-[#3F5185] text-white rounded-tr-none" : "bg-muted rounded-tl-none"}`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#3F5185] flex items-center justify-center text-white shrink-0">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl rounded-tl-none bg-muted text-xs italic">Processing context...</div>
          </div>
        )}
      </div>

      <div className="flex gap-2 p-1 bg-muted rounded-xl border">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type to reason about the current context..."
          className="flex-1 bg-transparent px-4 py-2 text-sm outline-none"
        />
        <Button onClick={handleSend} disabled={!input.trim() || loading} size="icon" className="bg-[#3F5185]">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
