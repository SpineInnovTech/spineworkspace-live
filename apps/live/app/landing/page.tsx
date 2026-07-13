import { LandingHero } from '@/components/landing-hero';
import { LandingFeatures } from '@/components/landing-features';
import { LandingIntegrations } from '@/components/landing-integrations';
import { LandingBenefits } from '@/components/landing-benefits';
import { LandingPricing } from '@/components/landing-pricing';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'IntegrateWise — Your work, ready for you.',
  description: 'Connect your tools, remember your context, and have the hard work done before you start. AI that knows your business — without running your business.',
};

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <LandingHero />
      <LandingFeatures />
      <LandingBenefits />
      <LandingIntegrations />
      <LandingPricing />
      <Footer />
    </main>
  );
}
