/**
 * Signup Page - Marketing landing page for user registration
 * 
 * Uses Anti-Gravity dark theme for brand consistency
 * Integrated with shared Navigation and Footer components
 */
import { Link } from "react-router";
import { ArrowRight, CheckCircle, Star, Users, Zap, Shield, Rocket, TrendingUp, Clock, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_SIGNUP_URL } from "@/lib/app-urls";
import { PRICING_PLANS, PRICING_METADATA } from "@/lib/pricing-config";
import { TRUST_METRICS } from "@/lib/testimonials-config";

export default function SignupPage() {
  const features = [
    {
      icon: Zap,
      title: "Quick Setup",
      description: "Connect your first tool in under 60 seconds. No complex configuration required.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Work together with shared insights and unified data across your entire team.",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Enterprise-grade security with full control over your data and AI interactions.",
    },
  ];

  // Use unified pricing config - display simplified plan info
  const simplifiedPlans = [
    {
      name: PRICING_PLANS[0].name, // Starter
      price: PRICING_PLANS[0].price.monthly,
      period: "forever",
      description: "Perfect for individuals exploring connected workspace.",
      features: PRICING_PLANS[0].features.slice(0, 4),
      popular: false,
    },
    {
      name: PRICING_PLANS[1].name, // Pro (was "Growth")
      price: PRICING_PLANS[1].price.monthly,
      period: "/user/month",
      description: "For teams that need full AI capabilities and governance.",
      features: [
        "Unlimited integrations",
        "All 15 workspace modules",
        "7 AI agents with HITL",
        "Priority support"
      ],
      popular: true,
    },
  ];

  return (
    <div className="min-h-screen bg-iw-bg">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto text-center">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Get Started
          </span>
          <h1 className="mt-6 font-display font-bold text-4xl lg:text-6xl text-iw-text">
            Start Your Free Trial
          </h1>
          <p className="mt-6 text-lg text-iw-text-secondary max-w-2xl mx-auto leading-relaxed">
            Connect your tools, unify your data, and let AI-powered insights transform your workflow. 
            No credit card required.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href={APP_SIGNUP_URL}>
              <Button 
                size="lg" 
                className="bg-iw-accent text-iw-bg font-semibold px-8 py-6 text-base btn-lift"
              >
                <Rocket className="mr-2 w-5 h-5" />
                Get Started Free
              </Button>
            </a>
            <Link to="/pricing">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-white/20 text-iw-text hover:bg-white/5 px-8 py-6 text-base"
              >
                View Pricing
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-iw-accent" />
              No credit card required
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-iw-accent" />
              14-day free trial
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-iw-accent" />
              Cancel anytime
            </span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-2xl lg:text-3xl text-iw-text mb-4">
              Everything you need to get started
            </h2>
            <p className="text-iw-text-secondary max-w-xl mx-auto">
              Join thousands of teams already using IntegrateWise to unify their workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="p-8 rounded-xl glass-card hover:bg-white/5 transition-colors"
              >
                <div className="p-4 rounded-xl bg-iw-accent/20 w-fit mb-6">
                  <feature.icon className="w-8 h-8 text-iw-accent" />
                </div>
                <h3 className="font-display font-semibold text-xl text-iw-text mb-3">
                  {feature.title}
                </h3>
                <p className="text-iw-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
              Pricing
            </span>
            <h2 className="mt-4 font-display font-bold text-2xl lg:text-3xl text-iw-text mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-iw-text-secondary max-w-xl mx-auto">
              Start free, upgrade when you're ready. No hidden fees.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {simplifiedPlans.map((plan, index) => (
              <div 
                key={index}
                className={`p-8 rounded-xl border transition-colors relative ${
                  plan.popular 
                    ? 'bg-iw-accent/10 border-iw-accent/30' 
                    : 'glass-card hover:bg-white/5 border-white/10'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-iw-accent text-iw-bg text-xs font-medium">
                    Most Popular
                  </span>
                )}
                <h3 className="font-display font-semibold text-xl text-iw-text mb-2">
                  {plan.name}
                </h3>
                <div className="mb-4">
                  <span className="text-4xl font-display font-bold text-iw-text">
                    {plan.price}
                  </span>
                  <span className="text-iw-text-secondary ml-1">{plan.period}</span>
                </div>
                <p className="text-iw-text-secondary text-sm mb-6">
                  {plan.description}
                </p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-center gap-2 text-sm text-iw-text-secondary">
                      <CheckCircle className="w-4 h-4 text-iw-accent shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a href={APP_SIGNUP_URL} className="block">
                  <Button 
                    className={`w-full ${
                      plan.popular 
                        ? 'bg-iw-accent text-iw-bg hover:bg-iw-accent/90' 
                        : 'bg-white/10 text-iw-text hover:bg-white/20'
                    }`}
                  >
                    {plan.price === "Free" ? "Start Free" : "Start Free Trial"}
                  </Button>
                </a>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/pricing" className="text-iw-accent hover:underline text-sm">
              View full pricing details →
            </Link>
          </div>
        </div>
      </section>

      {/* Social Proof - Real Metrics */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card rounded-2xl p-8 lg:p-12">
            <div className="text-center mb-8">
              <h3 className="font-display font-bold text-2xl text-iw-text mb-4">
                Trusted by {TRUST_METRICS.businessesConnected} Businesses
              </h3>
              <div className="flex justify-center items-center gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-iw-text-secondary">{TRUST_METRICS.customerSatisfaction} rating from {TRUST_METRICS.reviewCount} customer reviews</p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-3xl font-display font-bold text-iw-accent mb-2">{TRUST_METRICS.activeUsers}</div>
                <p className="text-sm text-iw-text-secondary flex items-center justify-center gap-1">
                  <Users className="w-3 h-3" /> Active Users
                </p>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-iw-accent mb-2">{TRUST_METRICS.integrationsSupported}</div>
                <p className="text-sm text-iw-text-secondary flex items-center justify-center gap-1">
                  <Zap className="w-3 h-3" /> Integrations
                </p>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-iw-accent mb-2">{TRUST_METRICS.uptime}</div>
                <p className="text-sm text-iw-text-secondary flex items-center justify-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Uptime
                </p>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-iw-accent mb-2">{TRUST_METRICS.avgSetupTime}</div>
                <p className="text-sm text-iw-text-secondary flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> Setup Time
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display font-bold text-3xl lg:text-4xl text-iw-text mb-6">
            Ready to unify your workflow?
          </h2>
          <p className="text-iw-text-secondary mb-8">
            Join thousands of teams who've eliminated context switching and accelerated their decision-making.
          </p>
          <a href={APP_SIGNUP_URL}>
            <Button 
              size="lg" 
              className="bg-iw-accent text-iw-bg font-semibold px-10 py-6 text-lg btn-lift"
            >
              <Rocket className="mr-2 w-5 h-5" />
              Get Started Free
            </Button>
          </a>
        </div>
      </section>

    </div>
  );
}
