'use client';

import { useAuth } from '@/lib/auth';
import { useTenant } from '@/lib/context/tenant-context';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function TenantLandingPage() {
  const { user, isLoading } = useAuth();
  const tenant = useTenant();
  const router = useRouter();

  // Apply tenant branding via CSS variables
  const brandingStyle = tenant?.branding
    ? {
        '--primary-color': tenant.branding.primaryColor || '#3B82F6',
        '--background-color': tenant.branding.backgroundColor || '#F0F9FF',
      }
    : {};

  const handleGetStarted = () => {
    if (user) {
      if (user.onboardingComplete) {
        router.push('/work');
      } else {
        router.push('/onboarding');
      }
    } else {
      router.push('/auth/sign-in');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-12 h-12 bg-primary rounded-lg mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={brandingStyle as React.CSSProperties}
      className="min-h-screen bg-[var(--background-color)] overflow-hidden"
    >
      {/* Navigation */}
      <nav className="border-b border-border/50 sticky top-0 z-50 backdrop-blur-md bg-background/95">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {tenant?.branding?.logoUrl && (
              <span className="text-2xl">{tenant.branding.logoUrl}</span>
            )}
            <span className="text-lg font-semibold text-balance">{tenant?.name}</span>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {user.email}
                </span>
                <Button
                  onClick={handleGetStarted}
                  size="sm"
                  className="bg-[var(--primary-color)] text-white hover:opacity-90"
                >
                  {user.onboardingComplete ? 'Go to Workspace' : 'Continue Onboarding'}
                </Button>
              </>
            ) : (
              <Link href="/auth/sign-in">
                <Button
                  size="sm"
                  className="bg-[var(--primary-color)] text-white hover:opacity-90"
                >
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        <div className="max-w-4xl mx-auto text-center">
          {/* Background accent */}
          <div
            className="absolute inset-0 -top-1/2 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{
              background: `var(--primary-color)`,
            }}
          ></div>

          <div className="relative z-10">
            <div className="inline-block mb-4">
              <span
                className="px-3 py-1 rounded-full text-sm font-medium border"
                style={{
                  borderColor: `var(--primary-color)`,
                  color: `var(--primary-color)`,
                  backgroundColor: `var(--background-color)`,
                }}
              >
                Workspace for {tenant?.industry}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6 text-balance">
              {tenant?.landing?.headline || `Welcome to ${tenant?.name}`}
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-balance">
              {tenant?.landing?.subhead ||
                `${tenant?.name} is your unified workspace for managing integrations and automating your workflows.`}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={handleGetStarted}
                className="bg-[var(--primary-color)] text-white hover:opacity-90 text-base h-12"
              >
                {user ? 'Enter Workspace' : 'Get Started'}
              </Button>
              {!user && (
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base h-12"
                  asChild
                >
                  <Link href="/auth/sign-up">Create Account</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">What&apos;s Included</h2>
            <p className="text-lg text-muted-foreground">
              Everything you need to build, integrate, and deploy
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: 'One-Click Integrations',
                description:
                  'Connect to your favorite tools and services instantly with our secure connection system.',
                icon: '🔗',
              },
              {
                title: 'Intelligent Workflows',
                description:
                  'Automate complex processes with AI-powered agents that learn your workflow patterns.',
                icon: '⚡',
              },
              {
                title: 'Real-Time Collaboration',
                description:
                  'Work together seamlessly with team members in a shared workspace built for speed.',
                icon: '👥',
              },
              {
                title: 'Enterprise Security',
                description:
                  'Enterprise-grade security with role-based access control and audit logging.',
                icon: '🔒',
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="p-6 rounded-lg border border-border/50 bg-card hover:border-border transition-colors"
              >
                <div className="text-3xl mb-3">{feature.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industry-Specific Highlight */}
      {tenant?.industry && (
        <section className="px-4 sm:px-6 lg:px-8 py-20 bg-muted/30">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 capitalize">
                Built for {tenant.industry}
              </h2>
              <p className="text-lg text-muted-foreground">
                Industry-specific tools and workflows optimized for your business
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  label: 'Pre-built Templates',
                  value: `${Math.floor(Math.random() * 50) + 20}+`,
                },
                {
                  label: 'Available Integrations',
                  value: `${Math.floor(Math.random() * 100) + 50}+`,
                },
                {
                  label: 'Team Members',
                  value: 'Unlimited',
                },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="text-center p-6 rounded-lg border border-border/50 bg-card"
                >
                  <div
                    className="text-3xl sm:text-4xl font-bold mb-2"
                    style={{ color: `var(--primary-color)` }}
                  >
                    {stat.value}
                  </div>
                  <p className="text-muted-foreground text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            {user ? 'Ready to Continue?' : 'Ready to Get Started?'}
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            {user
              ? 'Pick up where you left off and keep building.'
              : 'Join the workspace and start integrating your tools today.'}
          </p>

          <Button
            size="lg"
            onClick={handleGetStarted}
            className="bg-[var(--primary-color)] text-white hover:opacity-90 text-base h-12"
          >
            {user ? 'Enter Workspace' : 'Create Account'}
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-muted/20 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>&copy; 2026 {tenant?.name}. All rights reserved.</p>
          <div className="flex gap-6 mt-4 sm:mt-0">
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
