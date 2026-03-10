import { Link } from "react-router";
import { ArrowRight, Layers, Database, Lock, RefreshCcw, BookOpen, MessageSquare } from "lucide-react";
import { motion } from "motion/react";
import { SEOHead, SEO_CONFIGS } from "@/components/seo/SEOHead";
import { MarketingEvents } from "@/lib/analytics";
import { useEffect } from "react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
};

const flows = [
  {
    icon: Database,
    title: "Tools & data",
    desc: "CRM, billing, and integrated systems merge into one normalized source of truth.",
  },
  {
    icon: BookOpen,
    title: "Documents & knowledge",
    desc: "Files, notes, and unstructured knowledge bases become searchable context.",
  },
  {
    icon: MessageSquare,
    title: "Conversations & memory",
    desc: "Historical AI interactions and past decisions are captured and contextualized.",
  },
];

const loops = [
  {
    title: "Connect",
    desc: "Aggregate tools, data, and documents into one unified workspace.",
  },
  {
    title: "Propose",
    desc: "AI analyzes signals across your ecosystem and proposes recommendations.",
  },
  {
    title: "Learn",
    desc: "Your approvals and manual adjustments feed back into the system to improve future insights.",
  },
];

const layers = [
  {
    title: "L0: Foundation Layer",
    desc: "Identity, onboarding, and role-based workspace setup with domain selection.",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    title: "L1: Workspace Layer", 
    desc: "15 modules across domains like RevOps, Customer Success, Product, and Engineering.",
    color: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    title: "L2: Cognitive Layer",
    desc: "14 AI engines analyzing patterns, predicting outcomes, and proposing actions.",
    color: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    title: "L3: Backend Engine",
    desc: "Universal data spine, pipeline processing, and service orchestration.",
    color: "bg-slate-50 text-slate-700 border-slate-200",
  },
];

export function ArchitecturePage() {
  useEffect(() => {
    MarketingEvents.pageView('/architecture');
  }, []);

  return (
    <div className="bg-white pt-24 pb-20">
      <SEOHead {...SEO_CONFIGS.architecture} />
      {/* Hero */}
      <section className="pt-20 pb-16 text-center px-5 sm:px-8 max-w-[900px] mx-auto">
        <motion.div {...fadeUp}>
          <span className="text-emerald-600 font-semibold text-[13px] tracking-[0.04em] mb-4 block uppercase">
            Architecture
          </span>
          <h1 className="text-[#0f1a15] text-[48px] sm:text-[56px] font-bold leading-[1.1] tracking-[-0.03em] mb-6">
            One system. Your tools, your docs, your decisions.
          </h1>
          <p className="text-[#5f7268] text-[18px] leading-[1.6] max-w-[600px] mx-auto mb-10">
            IntegrateWise separates your operational workspace from our cognitive layer, converging all inputs into a single, reliable architecture.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/pricing"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3 rounded-xl font-semibold text-[15px] transition-all"
            >
              Book a Demo
            </Link>
            <Link
              to="/platform"
              className="text-[#0f1a15] border border-gray-200 hover:bg-gray-50 px-7 py-3 rounded-xl font-medium text-[15px] transition-all"
            >
              See How It Works
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Main Visual - Architecture Layers */}
      <section className="px-5 sm:px-8 max-w-[1280px] mx-auto pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="rounded-3xl overflow-hidden border border-gray-100 shadow-2xl bg-gradient-to-br from-slate-50 to-emerald-50/50"
        >
          <div className="p-12">
            <h3 className="text-center text-2xl font-bold text-slate-900 mb-12">
              Four-Layer Cognitive OS Architecture
            </h3>
            <div className="space-y-6">
              {layers.map((layer, index) => (
                <motion.div
                  key={layer.title}
                  className={`p-6 rounded-xl border ${layer.color} transition-all hover:shadow-md`}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <h4 className="text-lg font-semibold mb-2">{layer.title}</h4>
                  <p className="text-sm opacity-80">{layer.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Three Flows */}
      <section className="py-20 bg-[#fafbfa] border-y border-gray-100">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-16">
            <h2 className="text-[32px] font-bold text-[#0f1a15] mb-4 tracking-[-0.02em]">
              Three Data Flows
            </h2>
            <p className="text-[#5f7268] text-[18px] leading-[1.6] max-w-[600px] mx-auto">
              Every piece of information in your organization flows through one of these three pathways to create unified understanding.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {flows.map((flow, index) => (
              <motion.div
                key={flow.title}
                className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
              >
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                  <flow.icon className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-[20px] font-semibold text-[#0f1a15] mb-3">
                  {flow.title}
                </h3>
                <p className="text-[#5f7268] text-[16px] leading-[1.6]">
                  {flow.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Three Loops */}
      <section className="py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-16">
            <h2 className="text-[32px] font-bold text-[#0f1a15] mb-4 tracking-[-0.02em]">
              Connect → Propose → Learn
            </h2>
            <p className="text-[#5f7268] text-[18px] leading-[1.6] max-w-[600px] mx-auto">
              Our cognitive loop ensures your system gets smarter with every decision you make.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {loops.map((loop, index) => (
              <motion.div
                key={loop.title}
                className="text-center relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white font-bold text-xl">
                  {index + 1}
                </div>
                {index < 2 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(50%+2rem)] w-[calc(100%-4rem)] h-0.5 bg-gradient-to-r from-emerald-200 to-transparent" />
                )}
                <h3 className="text-[24px] font-semibold text-[#0f1a15] mb-4">
                  {loop.title}
                </h3>
                <p className="text-[#5f7268] text-[16px] leading-[1.6]">
                  {loop.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Engine Loop Details */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <motion.div className="text-center mb-16" {...fadeUp}>
            <h2 className="text-[32px] font-bold text-[#0f1a15] mb-4 tracking-[-0.02em]">
              Engine Loop Process
            </h2>
            <p className="text-[#5f7268] text-[18px] leading-[1.6] max-w-[700px] mx-auto">
              Every data point flows through our 8-stage pipeline: Load → Normalize → Store → Think → Review & Approve (Govern) → Act → Audit → Repeat
            </p>
          </motion.div>

          <motion.div 
            className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100"
            {...fadeUp}
          >
            <div className="flex flex-wrap justify-center items-center gap-4 text-sm">
              {['LOAD', 'NORMALIZE', 'STORE', 'THINK', 'GOVERN', 'ACT', 'AUDIT', 'REPEAT'].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-full font-semibold">
                    {step}
                  </div>
                  {index < 7 && (
                    <ArrowRight className="w-4 h-4 text-gray-400 mx-2" />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <p className="text-emerald-700 font-semibold mb-2">Human-in-the-Loop Control</p>
              <p className="text-slate-600 text-sm">
                Govern is a HARD GATE: No action executes without explicit approval. Every decision has an audit trail.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <motion.div 
          className="max-w-[800px] mx-auto text-center px-5 sm:px-8"
          {...fadeUp}
        >
          <h2 className="text-[32px] font-bold text-[#0f1a15] mb-6 tracking-[-0.02em]">
            See the architecture in action
          </h2>
          <p className="text-[#5f7268] text-[18px] leading-[1.6] mb-10">
            Book a demo to see how our four-layer architecture transforms your disconnected tools into one intelligent workspace.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/app"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-semibold text-[16px] transition-all inline-flex items-center"
            >
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link
              to="/pricing"
              className="text-[#0f1a15] border border-gray-200 hover:bg-gray-50 px-8 py-4 rounded-xl font-medium text-[16px] transition-all"
            >
              View Pricing
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}