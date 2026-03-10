import { Link } from "react-router";
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { MarketingEvents } from "@/lib/analytics";
import { SEOHead, SEO_CONFIGS } from "@/components/seo/SEOHead";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
};

const plans = [
  {
    name: "Starter",
    desc: "For small teams getting started with unified operations.",
    price: { monthly: "Free", annual: "Free" },
    priceNote: "Up to 3 users",
    features: [
      "3 team members",
      "5 integrations",
      "Core workspace modules",
      "Basic AI suggestions",
      "7-day data retention",
      "Community support",
    ],
    cta: "Get started free",
    highlighted: false,
  },
  {
    name: "Pro",
    desc: "For growing teams that need full AI capabilities and governance.",
    price: { monthly: "$49", annual: "$39" },
    priceNote: "per user / month",
    features: [
      "Unlimited team members",
      "Unlimited integrations",
      "All 15 workspace modules",
      "7 AI agents with HITL",
      "Full cognitive layer",
      "90-day data retention",
      "Priority support",
      "Custom department hubs",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    desc: "For organizations with advanced security, compliance, and scale needs.",
    price: { monthly: "Custom", annual: "Custom" },
    priceNote: "tailored to your org",
    features: [
      "Everything in Pro",
      "SSO & SAML authentication",
      "Custom data retention",
      "Dedicated AI model training",
      "SLA guarantees",
      "Dedicated success manager",
      "Custom integrations",
      "On-premise deployment option",
    ],
    cta: "Talk to sales",
    highlighted: false,
  },
];

const faqs = [
  {
    q: "How does the free plan work?",
    a: "The Starter plan is free forever for up to 3 users. You get access to core workspace modules and basic AI suggestions with no credit card required.",
  },
  {
    q: "What's included in the free trial?",
    a: "The 14-day Pro trial includes all features — all 15 modules, 7 AI agents, the full cognitive layer, and unlimited integrations. No credit card needed to start.",
  },
  {
    q: "How does Human-in-the-Loop billing work?",
    a: "HITL is included in all plans. AI agents propose actions and you approve or reject them — there's no per-action billing. The system learns from your decisions.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes, you can upgrade or downgrade at any time. When upgrading, you'll be prorated. When downgrading, the change takes effect at your next billing cycle.",
  },
  {
    q: "What integrations are supported?",
    a: "We support 200+ integrations out of the box including Salesforce, HubSpot, Jira, Slack, Notion, Linear, GitHub, and more. Enterprise plans include custom integration support.",
  },
  {
    q: "Is my data secure?",
    a: "Absolutely. All data is encrypted at rest and in transit. We're SOC 2 Type II certified with GDPR compliance. Enterprise plans offer additional security controls and on-premise options.",
  },
];

export function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Track page view
  useEffect(() => {
    MarketingEvents.pageView('/pricing');
  }, []);

  const handlePricingToggle = (billing: boolean) => {
    setIsAnnual(billing);
    MarketingEvents.pricingToggle(billing ? 'annual' : 'monthly');
  };

  return (
    <div className="bg-white pt-24 pb-20">
      <SEOHead {...SEO_CONFIGS.pricing} />
      {/* Hero */}
      <section className="pt-20 pb-16 text-center px-5 sm:px-8 max-w-[900px] mx-auto">
        <motion.div {...fadeUp}>
          <span className="text-emerald-600 font-semibold text-[13px] tracking-[0.04em] mb-4 block uppercase">
            Pricing
          </span>
          <h1 className="text-[#0f1a15] text-[48px] sm:text-[56px] font-bold leading-[1.1] tracking-[-0.03em] mb-6">
            Start free, scale smart
          </h1>
          <p className="text-[#5f7268] text-[18px] leading-[1.6] max-w-[600px] mx-auto mb-10">
            Get started with our free plan and grow into the full power of AI-driven integration intelligence as your team scales.
          </p>
          
          {/* Billing Toggle */}
          <div className="inline-flex items-center bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => handlePricingToggle(false)}
              className={`px-6 py-2 rounded-lg font-medium text-[14px] transition-all ${
                !isAnnual
                  ? "bg-white text-[#0f1a15] shadow-sm"
                  : "text-[#5f7268] hover:text-[#0f1a15]"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => handlePricingToggle(true)}
              className={`px-6 py-2 rounded-lg font-medium text-[14px] transition-all relative ${
                isAnnual
                  ? "bg-white text-[#0f1a15] shadow-sm"
                  : "text-[#5f7268] hover:text-[#0f1a15]"
              }`}
            >
              Annual
              <span className="absolute -top-3 -right-2 bg-emerald-600 text-white text-[10px] px-2 py-1 rounded-full font-semibold">
                Save 20%
              </span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-20 px-5 sm:px-8 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              className={`relative overflow-hidden rounded-2xl border-2 bg-white p-8 transition-all hover:shadow-lg ${
                plan.highlighted
                  ? "border-emerald-600 ring-2 ring-emerald-600/20 shadow-lg"
                  : "border-gray-200 hover:border-emerald-300"
              }`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
            >
              {plan.highlighted && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                  <div className="bg-emerald-600 text-white text-[12px] font-semibold px-4 py-2 rounded-full">
                    Most Popular
                  </div>
                </div>
              )}
              
              <div className="text-center">
                <h3 className="text-[24px] font-bold text-[#0f1a15] mb-2">
                  {plan.name}
                </h3>
                <p className="text-[#5f7268] text-[14px] mb-6">
                  {plan.desc}
                </p>
                
                <div className="mb-6">
                  <div className="text-[48px] font-bold text-[#0f1a15] leading-none mb-2">
                    {isAnnual ? plan.price.annual : plan.price.monthly}
                  </div>
                  <div className="text-[#5f7268] text-[14px]">
                    {plan.priceNote}
                  </div>
                </div>
                
                <Link
                  to="/app"
                  className={`block w-full py-3 rounded-xl font-semibold text-[15px] transition-all mb-8 ${
                    plan.highlighted
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                      : "bg-gray-100 hover:bg-gray-200 text-[#0f1a15]"
                  }`}
                  onClick={() => MarketingEvents.pricingPlanClick(
                    plan.name, 
                    isAnnual ? plan.price.annual : plan.price.monthly
                  )}
                >
                  {plan.cta}
                </Link>
                
                <div className="space-y-4 text-left">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-[#0f1a15] text-[14px]">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 bg-gray-50 text-center">
        <motion.div className="max-w-[800px] mx-auto px-5 sm:px-8" {...fadeUp}>
          <div className="flex items-center justify-center gap-2 text-emerald-600 mb-4">
            <Zap className="w-5 h-5" />
            <span className="font-semibold text-[14px] uppercase tracking-wide">
              Zero Setup Time
            </span>
          </div>
          <h2 className="text-[28px] font-bold text-[#0f1a15] mb-4">
            2,400 businesses connected this month
          </h2>
          <p className="text-[#5f7268] text-[16px] leading-[1.6] max-w-[500px] mx-auto">
            Connect one tool and get a hydrated workspace with real insights in under 60 seconds. No empty dashboards, no waiting for data.
          </p>
        </motion.div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-5 sm:px-8 max-w-[800px] mx-auto">
        <motion.div className="text-center mb-16" {...fadeUp}>
          <h2 className="text-[32px] font-bold text-[#0f1a15] mb-4 tracking-[-0.02em]">
            Frequently asked questions
          </h2>
          <p className="text-[#5f7268] text-[18px] leading-[1.6]">
            Everything you need to know about pricing and plans.
          </p>
        </motion.div>
        
        <div className="space-y-6">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              className="border border-gray-200 rounded-xl overflow-hidden bg-white"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
              >
                <span className="text-[16px] font-semibold text-[#0f1a15]">
                  {faq.q}
                </span>
                <HelpCircle 
                  className={`w-5 h-5 text-[#5f7268] transition-transform ${
                    openFaq === index ? "rotate-180" : ""
                  }`} 
                />
              </button>
              
              {openFaq === index && (
                <div className="px-6 pb-4 border-t border-gray-100">
                  <p className="text-[#5f7268] text-[15px] leading-[1.6] pt-4">
                    {faq.a}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <motion.div className="max-w-[600px] mx-auto px-5 sm:px-8" {...fadeUp}>
          <h2 className="text-[32px] font-bold text-[#0f1a15] mb-6 tracking-[-0.02em]">
            Start building your cognitive workspace today
          </h2>
          <p className="text-[#5f7268] text-[18px] leading-[1.6] mb-10">
            Join thousands of teams using IntegrateWise to move from data chaos to intelligent decision-making.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/app"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-semibold text-[16px] transition-all inline-flex items-center"
            >
              Start Free Trial
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link
              to="/platform"
              className="text-[#0f1a15] border border-gray-200 hover:bg-gray-50 px-8 py-4 rounded-xl font-medium text-[16px] transition-all"
            >
              Learn More
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}