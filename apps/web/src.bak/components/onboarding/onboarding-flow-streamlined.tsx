/**
 * Streamlined Layer 0 Onboarding (2 STEPS ONLY)
 *
 * CONVERSION OPTIMIZATION - Hard Rule #3
 * Reduced from 6 complex steps → 2 core steps for mobile-first experience
 * 
 * Step 1: Essential Setup (Who are you + What do you do)
 * Step 2: Quick Connect (Optional - can skip to workspace)
 *
 * Advanced configuration moved to workspace settings post-onboarding
 */

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  ChevronRight,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  MessageSquare,
  Code,
  DollarSign,
  Mail,
  ShoppingCart,
  Wrench,
  GraduationCap,
  Building2,
  Plug,
  Check,
  ArrowRight,
  SkipForward,
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { LogoMark } from "../landing/Logo";
import { getDomainConfig, type Domain } from "../workspace/workspace-config";

interface OnboardingFlowStreamlinedProps {
  onComplete: (data: {
    userName: string;
    domain: Domain;
    connectors: {
      crm?: string;
      task?: string;
      workspace?: string;
    };
    role?: string;
    workspacePreference?: "WORK" | "PERSONAL" | "BOTH";
  }) => void;
  initialUserName?: string;
  initialEmail?: string;
  initialDomain?: Domain;
}

const STREAMLINED_STEPS = [
  { id: "essentials", label: "About You", icon: Building2 },
  { id: "connect", label: "Quick Connect", icon: Plug },
];

// Simplified domain selection - most popular first
const POPULAR_DOMAINS = [
  { id: "REVOPS" as Domain, label: "Revenue Operations", icon: TrendingUp, color: "#8B5CF6", description: "Forecasting, pipeline, analytics" },
  { id: "CUSTOMER_SUCCESS" as Domain, label: "Customer Success", icon: Users, color: "#10B981", description: "Account health, renewals, expansion" },
  { id: "SALES" as Domain, label: "Sales", icon: Target, color: "#0EA5E9", description: "Pipeline, deals, outreach" },
  { id: "MARKETING" as Domain, label: "Marketing", icon: MessageSquare, color: "#EC4899", description: "Campaigns, leads, attribution" },
  { id: "PRODUCT_ENGINEERING" as Domain, label: "Product & Engineering", icon: Code, color: "#6366F1", description: "Roadmap, features, incidents" },
  { id: "FINANCE" as Domain, label: "Finance", icon: DollarSign, color: "#14B8A6", description: "Revenue, expenses, compliance" },
  { id: "BIZOPS" as Domain, label: "Operations", icon: TrendingUp, color: "#06B6D4", description: "Projects, workflows, analytics" },
  { id: "SERVICE" as Domain, label: "Support", icon: Mail, color: "#F59E0B", description: "Tickets, knowledge, CSAT" },
] as const;

const QUICK_ROLES = [
  "Manager", "Director", "VP", "Individual Contributor", "Founder", "Admin"
];

// Domain-aware connectors — shown based on user's selected domain
const ALL_CONNECTORS = [
  // CRM
  { id: "hubspot", name: "HubSpot", icon: "🎯", category: "crm", domains: ["REVOPS", "CUSTOMER_SUCCESS", "SALES", "MARKETING", "BIZOPS"] },
  { id: "salesforce", name: "Salesforce", icon: "☁️", category: "crm", domains: ["REVOPS", "CUSTOMER_SUCCESS", "SALES", "MARKETING", "BIZOPS"] },
  // Communication
  { id: "slack", name: "Slack", icon: "💬", category: "communication", domains: ["REVOPS", "CUSTOMER_SUCCESS", "SALES", "MARKETING", "PRODUCT_ENGINEERING", "BIZOPS", "SERVICE", "FINANCE"] },
  { id: "gmail", name: "Gmail", icon: "📧", category: "email", domains: ["REVOPS", "CUSTOMER_SUCCESS", "SALES", "MARKETING", "BIZOPS", "SERVICE", "FINANCE"] },
  { id: "outlook", name: "Outlook", icon: "📨", category: "email", domains: ["REVOPS", "CUSTOMER_SUCCESS", "SALES", "MARKETING", "BIZOPS", "SERVICE", "FINANCE"] },
  // Productivity
  { id: "notion", name: "Notion", icon: "✨", category: "workspace", domains: ["PRODUCT_ENGINEERING", "MARKETING", "BIZOPS", "CUSTOMER_SUCCESS"] },
  { id: "google-calendar", name: "Google Calendar", icon: "📅", category: "calendar", domains: ["REVOPS", "CUSTOMER_SUCCESS", "SALES", "BIZOPS"] },
  // Project Management
  { id: "asana", name: "Asana", icon: "📋", category: "task", domains: ["PRODUCT_ENGINEERING", "MARKETING", "BIZOPS", "SERVICE"] },
  { id: "linear", name: "Linear", icon: "📐", category: "task", domains: ["PRODUCT_ENGINEERING", "BIZOPS"] },
  { id: "jira", name: "Jira", icon: "🔵", category: "task", domains: ["PRODUCT_ENGINEERING", "SERVICE", "BIZOPS"] },
  { id: "github", name: "GitHub", icon: "🐙", category: "engineering", domains: ["PRODUCT_ENGINEERING"] },
  // Finance
  { id: "stripe", name: "Stripe", icon: "💳", category: "payments", domains: ["FINANCE", "REVOPS", "BIZOPS"] },
  { id: "quickbooks", name: "QuickBooks", icon: "📊", category: "accounting", domains: ["FINANCE", "BIZOPS"] },
  // Support
  { id: "zendesk", name: "Zendesk", icon: "🎫", category: "support", domains: ["SERVICE", "CUSTOMER_SUCCESS"] },
  { id: "intercom", name: "Intercom", icon: "💬", category: "support", domains: ["SERVICE", "CUSTOMER_SUCCESS", "SALES"] },
  // AI
  { id: "openai", name: "OpenAI", icon: "🤖", category: "ai", domains: ["PRODUCT_ENGINEERING", "BIZOPS", "MARKETING"] },
  { id: "anthropic", name: "Claude AI", icon: "🧠", category: "ai", domains: ["PRODUCT_ENGINEERING", "BIZOPS", "MARKETING"] },
];

function getConnectorsForDomain(domain: string) {
  const relevant = ALL_CONNECTORS.filter(c => c.domains.includes(domain));
  if (relevant.length >= 6) return relevant.slice(0, 8);
  // Fallback: show top universal connectors
  return ALL_CONNECTORS.slice(0, 8);
}

// Backward compat — flat list for non-domain-aware callers
const ESSENTIAL_CONNECTORS = ALL_CONNECTORS.slice(0, 6);

export function OnboardingFlowStreamlined({ 
  onComplete, 
  initialUserName, 
  initialEmail, 
  initialDomain 
}: OnboardingFlowStreamlinedProps) {
  const isMobile = useIsMobile();
  const [step, setStep] = useState(0);

  // Step 1: Essentials
  const [userName, setUserName] = useState(initialUserName || "");
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(
    initialDomain && POPULAR_DOMAINS.find(d => d.id === initialDomain) ? initialDomain : null
  );
  const [role, setRole] = useState("");

  // Step 2: Optional connections
  const [selectedConnectors, setSelectedConnectors] = useState<string[]>([]);

  const canProceedStep1 = userName.trim() && selectedDomain && role.trim();
  const isLastStep = step === STREAMLINED_STEPS.length - 1;

  const handleNext = () => {
    if (step < STREAMLINED_STEPS.length - 1) {
      setStep(step + 1);
    }
  };

  const handleComplete = () => {
    const connectors: { crm?: string; task?: string; workspace?: string } = {};
    
    selectedConnectors.forEach(connectorId => {
      const connector = ESSENTIAL_CONNECTORS.find(c => c.id === connectorId);
      if (connector) {
        connectors[connector.category as keyof typeof connectors] = connectorId;
      }
    });

    onComplete({
      userName: userName.trim(),
      domain: selectedDomain!,
      connectors,
      role: role.trim(),
      workspacePreference: "BOTH",
    });
  };

  const handleSkipAndComplete = () => {
    onComplete({
      userName: userName.trim(),
      domain: selectedDomain!,
      connectors: {},
      role: role.trim(),
      workspacePreference: "BOTH",
    });
  };

  return (
    <div data-testid="onboarding-flow" className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center p-4">
      <motion.div 
        className={`w-full ${isMobile ? 'max-w-sm' : 'max-w-md'} space-y-8`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <LogoMark size={isMobile ? 32 : 40} color="currentColor" />
            <div className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
              IntegrateWise
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Get Started in 60 Seconds</h1>
            <p className="text-slate-400">
              Quick setup to unlock your AI-powered workspace
            </p>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-center gap-2">
            {STREAMLINED_STEPS.map((s, idx) => (
              <div
                key={s.id}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx <= step ? 'bg-emerald-400 w-8' : 'bg-slate-700 w-2'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="essentials"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center">
                <Building2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold">Tell us about yourself</h2>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                  What should we call you?
                </label>
                <Input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your name"
                  className={`bg-slate-800/50 border-slate-700 text-white ${isMobile ? 'h-12' : 'h-11'}`}
                  style={{ minHeight: isMobile ? 48 : 44 }}
                />
              </div>

              {/* Domain Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-300">
                  What's your primary work focus?
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {POPULAR_DOMAINS.map((domain) => {
                    const Icon = domain.icon;
                    const isSelected = selectedDomain === domain.id;
                    
                    return (
                      <motion.button
                        key={domain.id}
                        onClick={() => setSelectedDomain(domain.id)}
                        className={`p-4 rounded-xl border transition-all duration-200 text-left ${
                          isSelected
                            ? "border-emerald-400 bg-emerald-400/10 text-white"
                            : "border-slate-700 bg-slate-800/30 text-slate-300 hover:border-slate-600 hover:bg-slate-800/50"
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        style={{ minHeight: isMobile ? 44 : 'auto' }}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ background: `${domain.color}20` }}
                          >
                            <Icon className="w-4 h-4" style={{ color: domain.color }} />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{domain.label}</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {domain.description}
                            </div>
                          </div>
                          {isSelected && (
                            <Check className="w-4 h-4 text-emerald-400" />
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Role */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                  What's your role?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_ROLES.map((roleOption) => (
                    <motion.button
                      key={roleOption}
                      onClick={() => setRole(roleOption)}
                      className={`p-3 rounded-lg border text-sm font-medium transition-all duration-200 ${
                        role === roleOption
                          ? "border-emerald-400 bg-emerald-400/10 text-white"
                          : "border-slate-700 bg-slate-800/30 text-slate-400 hover:border-slate-600 hover:text-white"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ minHeight: isMobile ? 44 : 'auto' }}
                    >
                      {roleOption}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="connect"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center">
                <Plug className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold">Connect your tools</h2>
                <p className="text-slate-400 text-sm mt-2">
                  Optional: Connect 1-2 tools you use daily (you can add more later)
                </p>
              </div>

              {/* Domain-relevant connectors */}
              <div className="grid grid-cols-1 gap-3">
                {getConnectorsForDomain(domain).map((connector) => {
                  const isSelected = selectedConnectors.includes(connector.id);
                  
                  return (
                    <motion.button
                      key={connector.id}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedConnectors(prev => prev.filter(id => id !== connector.id));
                        } else {
                          setSelectedConnectors(prev => [...prev, connector.id]);
                        }
                      }}
                      className={`p-4 rounded-xl border transition-all duration-200 text-left ${
                        isSelected
                          ? "border-blue-400 bg-blue-400/10 text-white"
                          : "border-slate-700 bg-slate-800/30 text-slate-300 hover:border-slate-600"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ minHeight: isMobile ? 44 : 'auto' }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{connector.icon}</div>
                        <div className="flex-1">
                          <div className="font-medium">{connector.name}</div>
                          <div className="text-xs text-slate-500 capitalize">
                            {connector.category}
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-blue-400" />
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Skip Option */}
              <div className="text-center">
                <button
                  onClick={handleSkipAndComplete}
                  className="text-slate-400 hover:text-white text-sm inline-flex items-center gap-2 transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                  Skip for now - I'll connect tools later
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {step === 0 && (
            <Button
              onClick={handleNext}
              disabled={!canProceedStep1}
              className={`flex-1 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white font-semibold ${isMobile ? 'h-12' : 'h-11'} rounded-xl shadow-lg`}
              style={{ minHeight: isMobile ? 48 : 44 }}
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {step === 1 && (
            <>
              <Button
                onClick={handleSkipAndComplete}
                variant="outline"
                className={`flex-1 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800 ${isMobile ? 'h-12' : 'h-11'} rounded-xl`}
                style={{ minHeight: isMobile ? 48 : 44 }}
              >
                Skip & Continue
              </Button>
              <Button
                onClick={handleComplete}
                className={`flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold ${isMobile ? 'h-12' : 'h-11'} rounded-xl shadow-lg`}
                style={{ minHeight: isMobile ? 48 : 44 }}
              >
                {selectedConnectors.length > 0 ? `Connect ${selectedConnectors.length} tools` : "Get Started"}
                <Sparkles className="w-4 h-4 ml-2" />
              </Button>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </div>
      </motion.div>
    </div>
  );
}