import { LandingHero } from '@/components/landing-hero';
import { LandingFeatures } from '@/components/landing-features';
import { LandingIntegrations } from '@/components/landing-integrations';
import { LandingBenefits } from '@/components/landing-benefits';
import { LandingPricing } from '@/components/landing-pricing';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'IntegrateWise - Your Operational Twin',
  description: 'Unify your data, discover capabilities, and orchestrate workflows across every department. One platform. Infinite possibilities.',
};

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <LandingHero />
      <LandingFeatures />
      <LandingIntegrations />
      <LandingBenefits />
      <LandingPricing />
      <Footer />
    </main>
  );
}
