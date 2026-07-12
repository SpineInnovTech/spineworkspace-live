'use client'

import { ArrowRight, Zap, Layers, BarChart3, Shield, Rocket } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a3a2a] via-[#224a32] to-[#0d1f18]">
      {/* Navigation */}
      <nav className="border-b border-white/10 backdrop-blur-md bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#f4d03f] to-[#e8c12f] flex items-center justify-center">
              <Rocket className="w-5 h-5 text-[#1a3a2a]" />
            </div>
            <span className="text-xl font-bold text-white">IntegrateWise</span>
          </div>
          <Button 
            onClick={() => window.location.href = '/app'}
            className="bg-[#f4d03f] text-[#1a3a2a] hover:bg-[#e8c12f] font-semibold"
          >
            Launch App
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              AI-Powered Integration
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f4d03f] to-[#e8c12f]">
                Management Platform
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
              Unify your business integrations with intelligent automation. Connect your data sources, automate workflows, and gain real-time insights.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button 
              onClick={() => window.location.href = '/app'}
              size="lg"
              className="bg-[#f4d03f] text-[#1a3a2a] hover:bg-[#e8c12f] font-semibold text-base h-12"
            >
              Get Started <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 font-semibold text-base h-12"
            >
              View Demo
            </Button>
          </div>

          {/* Hero Image Placeholder */}
          <div className="pt-12">
            <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 sm:p-12">
              <div className="aspect-video bg-gradient-to-br from-white/5 to-white/0 rounded-lg border border-white/10 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Layers className="w-12 h-12 text-white/30 mx-auto" />
                  <p className="text-white/40 text-sm">Unified integration workspace</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-white/10 bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Powerful Features
            </h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              Everything you need to manage and automate your integrations
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group rounded-lg border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-all duration-300 hover:border-[#f4d03f]/30">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#f4d03f]/20 to-[#e8c12f]/10 flex items-center justify-center mb-4 group-hover:from-[#f4d03f]/30 group-hover:to-[#e8c12f]/20 transition-all">
                <Zap className="w-6 h-6 text-[#f4d03f]" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Smart Automation</h3>
              <p className="text-white/60 text-sm">
                Automate repetitive tasks with intelligent workflows. Save time and reduce errors.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group rounded-lg border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-all duration-300 hover:border-[#f4d03f]/30">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#f4d03f]/20 to-[#e8c12f]/10 flex items-center justify-center mb-4 group-hover:from-[#f4d03f]/30 group-hover:to-[#e8c12f]/20 transition-all">
                <BarChart3 className="w-6 h-6 text-[#f4d03f]" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Real-time Analytics</h3>
              <p className="text-white/60 text-sm">
                Monitor your integrations with comprehensive dashboards and real-time metrics.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group rounded-lg border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-all duration-300 hover:border-[#f4d03f]/30">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#f4d03f]/20 to-[#e8c12f]/10 flex items-center justify-center mb-4 group-hover:from-[#f4d03f]/30 group-hover:to-[#e8c12f]/20 transition-all">
                <Shield className="w-6 h-6 text-[#f4d03f]" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Enterprise Security</h3>
              <p className="text-white/60 text-sm">
                Bank-grade encryption and security controls for your data integrations.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="group rounded-lg border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-all duration-300 hover:border-[#f4d03f]/30">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#f4d03f]/20 to-[#e8c12f]/10 flex items-center justify-center mb-4 group-hover:from-[#f4d03f]/30 group-hover:to-[#e8c12f]/20 transition-all">
                <Layers className="w-6 h-6 text-[#f4d03f]" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Multi-Source Sync</h3>
              <p className="text-white/60 text-sm">
                Connect and synchronize data from multiple sources in real-time.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="group rounded-lg border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-all duration-300 hover:border-[#f4d03f]/30">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#f4d03f]/20 to-[#e8c12f]/10 flex items-center justify-center mb-4 group-hover:from-[#f4d03f]/30 group-hover:to-[#e8c12f]/20 transition-all">
                <Rocket className="w-6 h-6 text-[#f4d03f]" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Fast Deployment</h3>
              <p className="text-white/60 text-sm">
                Get up and running in minutes with pre-built connectors and templates.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="group rounded-lg border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-all duration-300 hover:border-[#f4d03f]/30">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#f4d03f]/20 to-[#e8c12f]/10 flex items-center justify-center mb-4 group-hover:from-[#f4d03f]/30 group-hover:to-[#e8c12f]/20 transition-all">
                <Shield className="w-6 h-6 text-[#f4d03f]" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">24/7 Support</h3>
              <p className="text-white/60 text-sm">
                Dedicated support team ready to help you succeed with your integrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Ready to unify your integrations?
            </h2>
            <p className="text-lg text-white/60">
              Start building your integration workflows today. No credit card required.
            </p>
          </div>
          <Button 
            onClick={() => window.location.href = '/app'}
            size="lg"
            className="bg-[#f4d03f] text-[#1a3a2a] hover:bg-[#e8c12f] font-semibold text-base h-12"
          >
            Launch App Now <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row justify-between items-center text-white/60 text-sm gap-4">
            <p>&copy; 2026 IntegrateWise. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white/80 transition-colors">Privacy</a>
              <a href="#" className="hover:text-white/80 transition-colors">Terms</a>
              <a href="#" className="hover:text-white/80 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
