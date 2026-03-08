import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import {
  Database,
  FileText,
  MessageSquare,
  Mail,
  Brain,
  ShieldCheck,
  BarChart3,
  Users,
  DollarSign,
  Search,
  Bot,
  Lock,
  GitBranch,
  ClipboardCheck,
  Server,
  Cpu,
  Network,
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Eye,
  Zap,
  CheckCircle2,
} from "lucide-react";

const archDiagram = "https://images.unsplash.com/photo-1664526937033-fe2c11f1be25?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGNvbm5lY3RlZCUyMG5ldHdvcmtzJTIwYmx1ZXByaW50JTIwZGlhZ3JhbXxlbnwxfHx8fDE3NzMwMDAxMzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral";


/* ─── Layer Definitions ─── */

const LAYERS = [
  {
    id: "shell",
    label: "Your View",
    title: "What You See & Work With",
    subtitle: "The Operational Reality",
    tagline: "Every team sees what matters to them.",
    color: "#ffffff",
    accent: "#000000",
    bg: "bg-white",
    border: "border-neutral-200",
  },
  {
    id: "think",
    label: "Smart Assistant",
    title: "Background Intelligence",
    subtitle: "Evolving the Workspace",
    tagline: "Think → Approve → Act",
    color: "#06b6d4",
    accent: "#06b6d4",
    bg: "bg-neutral-900",
    border: "border-neutral-700",
  },
  {
    id: "memory",
    label: "Business Memory",
    title: "Your Single Source of Truth",
    subtitle: "All your data, connected and unified",
    tagline: "One complete picture of your business",
    color: "#8b5cf6",
    accent: "#8b5cf6",
    bg: "bg-neutral-950",
    border: "border-neutral-800",
  },
  {
    id: "kernel",
    label: "The Engine",
    title: "Connects All Your Tools",
    subtitle: "Bringing in data from every app you use",
    tagline: "200+ tools supported",
    color: "#22c55e",
    accent: "#22c55e",
    bg: "bg-black",
    border: "border-neutral-800",
  },
];

/* ─── Shell Sub-Data ─── */

const shellViews = [
  { label: "Sales View", icon: BarChart3, items: ["Growth Goals", "Pipeline", "Win/Loss"] },
  { label: "CS & Ops View", icon: Users, items: ["Onboarding", "Health Score", "Renewal Risk"] },
  { label: "Marketing & Finance", icon: DollarSign, items: ["Cost Insights", "GST Drafts", "Campaign Results"] },
];

const evidenceDrawerItems = [
  { label: "Contract Review (PDF)", sub: "Review Document", icon: FileText },
  { label: "Urgent Client Email", sub: "Read Email (Outlook)", icon: Mail },
  { label: "Support Query (Slack)", sub: "View Ticket", icon: MessageSquare },
];

/* ─── Three-Plane Ingestion ─── */

const ingestionPlanes = [
  {
    title: "Business Records",
    sub: "(Structured)",
    items: ["CRMs", "ERPs", "Databases", "Contacts", "Orders", "Financials", "Inventory"],
  },
  {
    title: "Conversations & Docs",
    sub: "(Unstructured)",
    items: ["Emails", "Documents", "Meeting Notes", "Voice Calls", "Chat Messages"],
  },
  {
    title: "Learned Knowledge",
    sub: "(AI Memory)",
    items: ["Past Decisions", "Learned Patterns", "Generated Insights", "Smart Rules"],
  },
];

/* ─── Kernel Services ─── */

const kernelServices = [
  { label: "Data Management", icon: Database },
  { label: "Smart Search", icon: Search },
  { label: "AI Processing", icon: Bot },
  { label: "Security & Access", icon: Lock },
  { label: "Automated Actions", icon: GitBranch },
  { label: "Audit & Compliance", icon: ClipboardCheck },
];

const kernelInfra = [
  "Real-time Sync",
  "Team Collaboration",
  "Smart Matching",
  "Instant Search",
  "AI Quality Checks",
  "Secure Connections",
  "High-Speed Processing",
];

/* ─── Comparison Table ─── */

const comparisonRows = [
  { category: "Data", trad: "Scattered everywhere", iw: "One unified view" },
  { category: "Intelligence", trad: "You chase information", iw: "Insights come to you" },
  { category: "Workflow", trad: "Manual, copy-paste", iw: "Automated, connected" },
  { category: "Security", trad: "Patchwork, afterthought", iw: "Built-in from day one" },
  { category: "Experience", trad: "10 different apps", iw: "One single workspace" },
];

/* ═══════════════════════════════════════════════════════ */

export function ThreePlaneArchitecture() {
  const [activeLayer, setActiveLayer] = useState<string | null>(null);
  const [showDiagram, setShowDiagram] = useState(false);
  const [dataParticles, setDataParticles] = useState<number[]>([]);

  // Particle animation cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setDataParticles((prev) => {
        const next = [...prev, Date.now()];
        if (next.length > 8) next.shift();
        return next;
      });
    }, 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="architecture" className="py-20 lg:py-28 bg-neutral-50 border-y border-neutral-100 overflow-hidden">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* ─── Section Header ─── */}
        <div className="text-center mb-16">
          <motion.p
            className="text-sm text-neutral-600 mb-3 tracking-wide uppercase"
            style={{ fontWeight: 500 }}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Under the Hood
          </motion.p>
          <motion.h2
            className="text-3xl md:text-4xl lg:text-5xl tracking-tight mb-4"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            How Your{" "}
            <span className="text-black underline decoration-4 decoration-neutral-200 underline-offset-4">
              Data Flows
            </span>{" "}
            Through IntegrateWise
          </motion.h2>
          <motion.p
            className="max-w-3xl mx-auto text-muted-foreground"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Four layers working together — Your View, Smart Assistant, Business Memory,
            and The Engine. Hover each layer to explore.
          </motion.p>
        </div>

        {/* ─── Architecture Diagram Image (collapsible) ─── */}
        <motion.div
          className="max-w-5xl mx-auto mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.25 }}
        >
          <button
            onClick={() => setShowDiagram(!showDiagram)}
            className="w-full flex items-center justify-between px-6 py-3 bg-white border border-neutral-200 rounded-xl hover:border-black transition-colors shadow-sm"
          >
            <span className="text-sm text-neutral-700" style={{ fontWeight: 600 }}>
              View Full Architecture Blueprint
            </span>
            {showDiagram ? (
              <ChevronUp className="h-4 w-4 text-neutral-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-500" />
            )}
          </button>
          <AnimatePresence>
            {showDiagram && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden"
              >
                <div className="mt-4 bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl">
                  <ImageWithFallback
                    src={archDiagram}
                    alt="IntegrateWise Three-Plane Architecture"
                    className="w-full h-auto"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ─── Interactive Stacked Layer View ─── */}
        <div className="max-w-6xl mx-auto space-y-3">
          {LAYERS.map((layer, layerIdx) => {
            const isActive = activeLayer === layer.id;
            return (
              <motion.div
                key={layer.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 + layerIdx * 0.12 }}
                onMouseEnter={() => setActiveLayer(layer.id)}
                onMouseLeave={() => setActiveLayer(null)}
                className="relative cursor-pointer"
              >
                <motion.div
                  className={`rounded-2xl border overflow-hidden transition-all ${layer.bg} ${layer.border}`}
                  animate={{
                    scale: isActive ? 1.01 : 1,
                    boxShadow: isActive
                      ? `0 8px 40px ${layer.accent}15`
                      : "0 0 0px transparent",
                  }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Layer Header */}
                  <div
                    className={`flex items-center justify-between px-6 py-4 ${
                      layer.id === "shell"
                        ? "text-black"
                        : "text-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <motion.div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: layer.accent }}
                        animate={
                          isActive
                            ? {
                                scale: [1, 1.4, 1],
                                boxShadow: [
                                  `0 0 0px ${layer.accent}`,
                                  `0 0 12px ${layer.accent}`,
                                  `0 0 0px ${layer.accent}`,
                                ],
                              }
                            : {}
                        }
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                      <div>
                        <span
                          className="text-xs uppercase tracking-wider"
                          style={{ fontWeight: 700 }}
                        >
                          {layer.label}
                        </span>
                        <span
                          className={`mx-2 text-xs ${
                            layer.id === "shell"
                              ? "text-neutral-400"
                              : "text-neutral-500"
                          }`}
                        >
                          —
                        </span>
                        <span
                          className={`text-sm ${
                            layer.id === "shell"
                              ? "text-neutral-700"
                              : "text-neutral-300"
                          }`}
                          style={{ fontWeight: 500 }}
                        >
                          {layer.title}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono ${
                        layer.id === "shell"
                          ? "text-neutral-400"
                          : "text-neutral-500"
                      }`}
                    >
                      {layer.tagline}
                    </span>
                  </div>

                  {/* Expandable Content */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        {layer.id === "shell" && <ShellContent />}
                        {layer.id === "think" && <ThinkContent />}
                        {layer.id === "memory" && (
                          <MemoryContent dataParticles={dataParticles} />
                        )}
                        {layer.id === "kernel" && <KernelContent />}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Connector Arrow between layers */}
                {layerIdx < LAYERS.length - 1 && (
                  <div className="flex justify-center py-1">
                    <motion.div
                      animate={{ y: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <ArrowDown className="h-4 w-4 text-neutral-300" />
                    </motion.div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* ─── Three-Plane Ingestion + Comparison Grid ─── */}
        <div className="max-w-6xl mx-auto mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Three Ingestion Planes */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h3
              className="text-xl mb-6"
              style={{ fontWeight: 700 }}
            >
              Where Your Data Comes From
            </h3>
            <div className="space-y-4">
              {ingestionPlanes.map((plane, i) => (
                <motion.div
                  key={plane.title}
                  className="bg-white border border-neutral-200 rounded-xl p-5 hover:border-black transition-colors shadow-sm"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="h-6 w-6 rounded flex items-center justify-center text-white text-[10px]"
                      style={{
                        fontWeight: 700,
                        backgroundColor:
                          i === 0
                            ? "#000000"
                            : i === 1
                            ? "#8b5cf6"
                            : "#06b6d4",
                      }}
                    >
                      {i + 1}
                    </div>
                    <span style={{ fontWeight: 700 }}>
                      {plane.title}
                    </span>
                    <span className="text-xs text-neutral-400">
                      {plane.sub}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {plane.items.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-1 bg-neutral-100 border border-neutral-200 rounded text-[11px] text-neutral-600"
                        style={{ fontWeight: 500 }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right: Comparison Table */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h3
              className="text-xl mb-6"
              style={{ fontWeight: 700 }}
            >
              Traditional Tools vs IntegrateWise
            </h3>
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
              {/* Table Header */}
              <div className="grid grid-cols-3 bg-black text-white">
                <div
                  className="px-4 py-3 text-[11px] uppercase tracking-wider"
                  style={{ fontWeight: 700 }}
                >
                  Category
                </div>
                <div
                  className="px-4 py-3 text-[11px] uppercase tracking-wider border-l border-neutral-700"
                  style={{ fontWeight: 700 }}
                >
                  Traditional Tools
                </div>
                <div
                  className="px-4 py-3 text-[11px] uppercase tracking-wider border-l border-neutral-700"
                  style={{ fontWeight: 700 }}
                >
                  IntegrateWise OS
                </div>
              </div>
              {comparisonRows.map((row, i) => (
                <motion.div
                  key={row.category}
                  className={`grid grid-cols-3 ${
                    i % 2 === 0 ? "bg-white" : "bg-neutral-50"
                  } ${
                    i < comparisonRows.length - 1
                      ? "border-b border-neutral-100"
                      : ""
                  }`}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.08 }}
                >
                  <div
                    className="px-4 py-3 text-sm text-neutral-800"
                    style={{ fontWeight: 600 }}
                  >
                    {row.category}
                  </div>
                  <div className="px-4 py-3 text-sm text-neutral-400 border-l border-neutral-100">
                    {row.trad}
                  </div>
                  <div
                    className="px-4 py-3 text-sm text-black border-l border-neutral-100"
                    style={{ fontWeight: 600 }}
                  >
                    {row.iw}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════ LAYER CONTENTS ═══════════════════════ */

/* ─── Shell Content ─── */
function ShellContent() {
  return (
    <div className="px-6 pb-6 border-t border-neutral-100">
      {/* Three Views */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 mb-6">
        {shellViews.map((view, i) => {
          const Icon = view.icon;
          return (
            <motion.div
              key={view.label}
              className="bg-neutral-50 border border-neutral-200 rounded-xl p-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="h-7 w-7 bg-black text-white rounded-lg flex items-center justify-center">
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <span
                  className="text-xs text-neutral-800"
                  style={{ fontWeight: 700 }}
                >
                  {view.label}
                </span>
              </div>
              <div className="space-y-1.5">
                {view.items.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-[11px] text-neutral-500"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
                    {item}
                  </div>
                ))}
              </div>
              {/* Simulated mini-chart */}
              <div className="mt-3 flex items-end gap-1 h-6">
                {[40, 65, 30, 80, 55, 70, 45].map((h, j) => (
                  <motion.div
                    key={j}
                    className="flex-1 bg-neutral-200 rounded-t"
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 0.3 + j * 0.05, duration: 0.4 }}
                  />
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Evidence Drawer + Governance Gate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Evidence Drawer */}
        <motion.div
          className="bg-white border border-neutral-200 rounded-xl p-4"
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Eye className="h-4 w-4 text-neutral-500" />
            <span
              className="text-xs text-neutral-700 uppercase tracking-wider"
              style={{ fontWeight: 700 }}
            >
              Evidence Drawer
            </span>
          </div>
          <div className="space-y-2">
            {evidenceDrawerItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  className="flex items-center gap-3 p-2 bg-neutral-50 rounded-lg border border-neutral-100"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                >
                  <Icon className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-[11px] text-neutral-800 truncate"
                      style={{ fontWeight: 600 }}
                    >
                      {item.label}
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {item.sub}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Governance Gate */}
        <motion.div
          className="bg-white border border-amber-200 rounded-xl p-4"
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-4 w-4 text-amber-600" />
            <span
              className="text-xs text-neutral-700 uppercase tracking-wider"
              style={{ fontWeight: 700 }}
            >
              The Governance Gate
            </span>
          </div>
          <p className="text-[11px] text-neutral-500 mb-3">
            Nothing happens without your review and approval.
            Every action has a clear reason behind it.
          </p>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="px-2 py-1 bg-neutral-100 rounded text-neutral-600" style={{ fontWeight: 600 }}>
              Think
            </span>
            <ArrowRight className="h-3 w-3 text-neutral-400" />
            <span className="px-2 py-1 bg-amber-100 rounded text-amber-700" style={{ fontWeight: 600 }}>
              Approve
            </span>
            <ArrowRight className="h-3 w-3 text-neutral-400" />
            <span className="px-2 py-1 bg-green-100 rounded text-green-700" style={{ fontWeight: 600 }}>
              Act
            </span>
          </div>
          <motion.div
            className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-lg text-[10px] text-amber-700"
            style={{ fontWeight: 600 }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Your approval required. You stay in control.
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

/* ─── Think Engine Content ─── */
function ThinkContent() {
  const [processingStage, setProcessingStage] = useState(0);
  const stages = [
    "Reading your business data...",
    "Matching contacts across tools...",
    "Spotting trends and risks...",
    "Preparing smart suggestions...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProcessingStage((prev) => (prev + 1) % stages.length);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-6 pb-6 border-t border-neutral-800 text-white">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {/* Context Graph Mini */}
        <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
          <div className="flex items-center gap-2 mb-3">
            <Network className="h-4 w-4 text-cyan-400" />
            <span
              className="text-[11px] uppercase tracking-wider text-neutral-400"
              style={{ fontWeight: 700 }}
            >
              Context Graph
            </span>
          </div>
          <div className="relative h-28 flex items-center justify-center">
            {/* Central node */}
            <motion.div
              className="h-8 w-8 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center z-10"
              animate={{
                boxShadow: [
                  "0 0 0px rgba(6,182,212,0)",
                  "0 0 20px rgba(6,182,212,0.3)",
                  "0 0 0px rgba(6,182,212,0)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Brain className="h-4 w-4 text-cyan-400" />
            </motion.div>
            {/* Orbiting dots */}
            {[0, 72, 144, 216, 288].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const x = Math.cos(rad) * 42;
              const y = Math.sin(rad) * 42;
              return (
                <motion.div
                  key={i}
                  className="absolute h-3 w-3 rounded-full bg-neutral-700 border border-neutral-600"
                  style={{
                    left: `calc(50% + ${x}px - 6px)`,
                    top: `calc(50% + ${y}px - 6px)`,
                  }}
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.3,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Think Processing */}
        <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700 font-mono">
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span
              className="text-[11px] uppercase tracking-wider text-neutral-400"
              style={{ fontWeight: 700, fontFamily: "inherit" }}
            >
              Processing
            </span>
          </div>
          <div className="space-y-2">
            {stages.map((stage, i) => (
              <motion.div
                key={stage}
                className={`text-[11px] flex items-center gap-2 ${
                  i === processingStage
                    ? "text-cyan-400"
                    : i < processingStage
                    ? "text-green-500/60"
                    : "text-neutral-600"
                }`}
                animate={i === processingStage ? { x: [0, 3, 0] } : {}}
                transition={{ duration: 0.5 }}
              >
                {i < processingStage ? (
                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                ) : i === processingStage ? (
                  <motion.div
                    className="h-3 w-3 shrink-0"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <Zap className="h-3 w-3" />
                  </motion.div>
                ) : (
                  <div className="h-3 w-3 rounded-full bg-neutral-700 shrink-0" />
                )}
                {stage}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Suggestions Output */}
        <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="h-4 w-4 text-amber-400" />
            <span
              className="text-[11px] uppercase tracking-wider text-neutral-400"
              style={{ fontWeight: 700 }}
            >
              Suggestions
            </span>
          </div>
          <div className="space-y-2">
            {[
              { text: "Send renewal reminder to FinanceFlow", type: "amber" },
              { text: "Expansion opportunity: TechServe (+34%)", type: "green" },
              { text: "Schedule preventive maintenance CNC-04", type: "neutral" },
            ].map((sug, i) => (
              <motion.div
                key={sug.text}
                className={`text-[11px] p-2 rounded-lg border ${
                  sug.type === "amber"
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-300"
                    : sug.type === "green"
                    ? "bg-green-500/10 border-green-500/20 text-green-300"
                    : "bg-neutral-700/50 border-neutral-600 text-neutral-400"
                }`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
              >
                {sug.text}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Memory Content ─── */
function MemoryContent({ dataParticles }: { dataParticles: number[] }) {
  return (
    <div className="px-6 pb-6 border-t border-neutral-800 text-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {/* Central Schema */}
        <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800">
          <div className="flex items-center gap-2 mb-3">
            <Database className="h-4 w-4 text-purple-400" />
            <span
              className="text-[11px] uppercase tracking-wider text-neutral-400"
              style={{ fontWeight: 700 }}
            >
              54-Field Business Profile
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              "Entity ID",
              "Status",
              "Category",
              "Sentiment",
              "Amount",
              "Currency",
              "GSTIN",
              "Timestamp",
              "Source",
              "Confidence",
              "Linked IDs",
              "Role Tag",
            ].map((field, i) => (
              <motion.div
                key={field}
                className="px-2 py-1.5 bg-neutral-800 border border-neutral-700 rounded text-[10px] text-neutral-400 text-center"
                style={{ fontWeight: 500 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
              >
                {field}
              </motion.div>
            ))}
          </div>
          <div className="mt-3 text-[10px] text-neutral-600 font-mono">
            Bank-grade encryption • Hosted in India (Mumbai, BLR, DEL)
          </div>
        </div>

        {/* Data Flow Animation */}
        <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800 relative overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="h-4 w-4 text-purple-400" />
            <span
              className="text-[11px] uppercase tracking-wider text-neutral-400"
              style={{ fontWeight: 700 }}
            >
              Live Data Flow
            </span>
          </div>

          {/* Animated data particles */}
          <div className="relative h-24">
            {dataParticles.map((id, i) => (
              <motion.div
                key={id}
                className="absolute h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    i % 3 === 0
                      ? "#8b5cf6"
                      : i % 3 === 1
                      ? "#06b6d4"
                      : "#22c55e",
                  top: `${20 + (i % 4) * 20}%`,
                }}
                initial={{ left: "0%", opacity: 0 }}
                animate={{ left: "100%", opacity: [0, 1, 1, 0] }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
            ))}
            {/* Lanes */}
            {[0, 1, 2, 3].map((lane) => (
              <div
                key={lane}
                className="absolute w-full h-px bg-neutral-800"
                style={{ top: `${20 + lane * 20}%` }}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-neutral-600 font-mono mt-2">
            <span>Ingestion → Organize → Insights</span>
            <span className="text-green-500">● Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Kernel Content ─── */
function KernelContent() {
  return (
    <div className="px-6 pb-6 border-t border-neutral-800 text-white">
      <div className="mt-4">
        {/* Top Row: Services */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
          {kernelServices.map((svc, i) => {
            const Icon = svc.icon;
            return (
              <motion.div
                key={svc.label}
                className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-center hover:border-green-500/30 transition-colors"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <Icon className="h-4 w-4 text-green-400 mx-auto mb-2" />
                <span
                  className="text-[10px] text-neutral-400 leading-tight"
                  style={{ fontWeight: 600 }}
                >
                  {svc.label}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Row: Infrastructure */}
        <div className="flex flex-wrap gap-2">
          {kernelInfra.map((infra, i) => (
            <motion.span
              key={infra}
              className="px-2.5 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-[10px] text-neutral-500"
              style={{ fontWeight: 500 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.05 }}
            >
              {infra}
            </motion.span>
          ))}
        </div>

        <motion.div
          className="mt-4 flex items-center gap-2 text-[10px] text-neutral-600 font-mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Server className="h-3 w-3 text-green-500" />
          <span>
            Hosted in India • Mumbai • Bangalore • Delhi NCR •
            Always-on reliability
          </span>
        </motion.div>
      </div>
    </div>
  );
}