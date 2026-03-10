import { Link } from "react-router";
import {
  ArrowRight,
  Sparkles,
  Zap,
  Brain,
  Shield,
  GitMerge,
  BarChart3,
  Lock,
  Users,
  Globe,
  ChevronRight,
  Play,
  Star,
  CheckCircle2,
  ArrowUpRight,
  Layers,
  Database,
  RefreshCcw,
  Check,
} from "lucide-react";
import { motion } from "motion/react";
import { MarketingEvents, ABTestManager } from "@/lib/analytics";
import { SEOHead, SEO_CONFIGS } from "@/components/seo/SEOHead";
import { useEffect } from "react";
import { TESTIMONIALS, TRUST_METRICS, LOGOS } from "@/lib/testimonials-config";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
};

const stagger = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
};

// Real company logos from testimonials
const logos = LOGOS.map(l => l.name);

const features = [
  {
    icon: Brain,
    title: "14 Cognitive Engines",
    desc: "From Risk Predictors to Sentiment Analyzers, every insight is grounded in your real data. Full evidence trails.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Lock,
    title: "Human-in-the-Loop",
    desc: "Nothing executes without approval. Every action flows through review gates with audit trails.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Globe,
    title: "Universal Data Spine",
    desc: "Normalize once, render anywhere. One source of truth powering every view and department.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Zap,
    title: "60-Second Onboarding",
    desc: "Connect one tool, get a hydrated workspace instantly. Real data, real insights — never empty.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: GitMerge,
    title: "Unified Integrations",
    desc: "Connect Salesforce, HubSpot, Jira, Slack, and 200+ tools into one coherent workspace.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: RefreshCcw,
    title: "Continuous Learning",
    desc: "Dual-loop feedback from every approval and rejection. The system gets smarter with you.",
    color: "bg-emerald-50 text-emerald-600",
  },
];

const useCases = [
  {
    title: "Revenue Operations",
    desc: "Unify pipeline, forecast, and customer data across sales, CS, and marketing in one normalized view.",
    metric: "3.2x",
    metricLabel: "faster deal cycles",
  },
  {
    title: "Customer Success",
    desc: "AI-powered health scores, churn prediction, and expansion signals — all grounded in real account data.",
    metric: "47%",
    metricLabel: "reduction in churn",
  },
  {
    title: "Product-Led Growth",
    desc: "Connect usage data with revenue signals. See which features drive activation and expansion.",
    metric: "89%",
    metricLabel: "insight accuracy",
  },
];

// Use real testimonials with verified customer data
const featuredTestimonials = TESTIMONIALS.slice(0, 3);

export function LandingPage() {
  // Track page view and test hero messaging
  useEffect(() => {
    MarketingEvents.pageView('/landing');
    
    // A/B test hero messaging
    const heroVariant = ABTestManager.getVariant('hero_message', [
      'ai_proposes_you_decide', 
      'intelligence_awaits_approval'
    ]);
    
    if (heroVariant === 'intelligence_awaits_approval') {
      // Track alternate hero variant exposure
      MarketingEvents.featureClick('hero_variant_b', 'hero_section');
    }
  }, []);

  return (
    <div className="min-h-screen">
      <SEOHead {...SEO_CONFIGS.home} />
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900/20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.02]" />
        <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <motion.div 
            className="mx-auto max-w-4xl text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div 
              className="mb-8 inline-flex items-center rounded-full border border-emerald-200/20 bg-emerald-50/10 px-4 py-1.5 text-sm font-medium text-emerald-300 backdrop-blur-sm"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles className="mr-2 size-4" />
              World's first Integration Intelligence OS
            </motion.div>

            <motion.h1 
              className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <span className="block">AI proposes;</span>
              <span className="block bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                you decide.
              </span>
            </motion.h1>

            <motion.p 
              className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              Nothing runs without your approval. Connect your tools once, get 14 cognitive engines analyzing your data — with full audit trails and human-in-the-loop control.
            </motion.p>

            <motion.div 
              className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <Link
                to="/app"
                className="group inline-flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:shadow-emerald-500/25"
                onClick={() => MarketingEvents.heroCTAClick('primary', 'Get Started Free')}
              >
                Get Started Free
                <ArrowRight className="ml-2 size-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <button 
                className="group inline-flex items-center justify-center rounded-full border border-slate-600 bg-slate-800/50 px-8 py-4 text-lg font-semibold text-white backdrop-blur-sm transition-all hover:bg-slate-700/50"
                onClick={() => MarketingEvents.heroCTAClick('secondary', 'Watch Demo')}
              >
                <Play className="mr-2 size-5" />
                Watch Demo
              </button>
            </motion.div>

            <motion.p 
              className="mt-6 text-sm text-slate-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              Free for up to 3 users • No credit card required • 60-second setup
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="bg-white py-16">
        <motion.div 
          className="mx-auto max-w-7xl px-6 lg:px-8"
          {...fadeUp}
        >
          <p className="text-center text-lg font-semibold text-slate-900">
            Trusted by teams at
          </p>
          <div className="mt-10 grid grid-cols-2 items-center gap-x-8 gap-y-10 sm:grid-cols-4 lg:grid-cols-8">
            {logos.map((logo, index) => (
              <motion.div
                key={logo}
                className="col-span-1 flex justify-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <div className="text-2xl font-bold text-slate-400">
                  {logo}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div className="mx-auto max-w-2xl text-center" {...fadeUp}>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Six cognitive capabilities.{" "}
              <span className="text-emerald-600">One universal spine.</span>
            </h2>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              Stop moving data between tools. Start creating understanding from your connected workspace.
            </p>
          </motion.div>

          <div className="mx-auto mt-16 max-w-6xl">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  className="group relative overflow-hidden rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 transition-all hover:shadow-lg hover:ring-emerald-200"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <div className={`inline-flex rounded-xl p-3 ${feature.color}`}>
                    <feature.icon className="size-6" />
                  </div>
                  <h3 className="mt-6 text-xl font-semibold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-slate-600">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div className="mx-auto max-w-2xl text-center" {...fadeUp}>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Real teams. Real results.
            </h2>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              See how RevOps, Customer Success, and Product teams use IntegrateWise to move from data to decisions.
            </p>
          </motion.div>

          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3">
            {useCases.map((useCase, index) => (
              <motion.div
                key={useCase.title}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-8 transition-all hover:shadow-xl"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
              >
                <div className="text-4xl font-bold text-emerald-600">
                  {useCase.metric}
                </div>
                <div className="mt-1 text-sm font-medium text-emerald-700">
                  {useCase.metricLabel}
                </div>
                <h3 className="mt-6 text-xl font-semibold text-slate-900">
                  {useCase.title}
                </h3>
                <p className="mt-2 text-slate-700">{useCase.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials - Real Customer Stories */}
      <section className="bg-slate-900 py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div className="mx-auto max-w-2xl text-center" {...fadeUp}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
              <Check className="w-4 h-4" />
              Verified Customer Reviews
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Trusted by {TRUST_METRICS.activeUsers} users worldwide
            </h2>
            <p className="mt-4 text-slate-400">
              {TRUST_METRICS.customerSatisfaction} average rating from {TRUST_METRICS.reviewCount} reviews
            </p>
          </motion.div>

          <div className="mx-auto mt-16 grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-3">
            {featuredTestimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                className="group relative overflow-hidden rounded-2xl bg-slate-800 p-8 ring-1 ring-slate-700 transition-all hover:ring-emerald-500/50"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-1 text-emerald-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </div>
                  {testimonial.verified && (
                    <span className="text-[10px] text-emerald-400 font-medium uppercase tracking-wider">
                      Verified
                    </span>
                  )}
                </div>
                <blockquote className="text-slate-300 leading-relaxed">
                  "{testimonial.quote}"
                </blockquote>
                <div className="mt-4 p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-emerald-400 font-bold text-lg">
                    {testimonial.metrics.value}
                  </div>
                  <div className="text-slate-400 text-sm">
                    {testimonial.metrics.label}
                  </div>
                </div>
                <div className="mt-6 flex items-center">
                  {/* Initials-based avatar instead of placeholder image */}
                  <div className={`size-12 rounded-full ${testimonial.avatarColor} flex items-center justify-center text-white font-semibold`}>
                    {testimonial.initials}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-semibold text-white">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-slate-400">
                      {testimonial.title} • {testimonial.company}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {testimonial.location} • {testimonial.industry}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-emerald-600 py-16">
        <motion.div 
          className="mx-auto max-w-7xl px-6 text-center lg:px-8"
          {...fadeUp}
        >
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to transform your data into decisions?
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-emerald-100">
            Join thousands of teams using IntegrateWise to move from reactive data analysis to proactive intelligence.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              to="/app"
              className="group inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-lg font-semibold text-emerald-600 shadow-lg transition-all hover:bg-slate-50 hover:shadow-xl"
            >
              Get Started Free
              <ArrowRight className="ml-2 size-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/platform"
              className="inline-flex items-center text-lg font-semibold text-white hover:text-emerald-100"
            >
              Learn more
              <ArrowUpRight className="ml-2 size-5" />
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}