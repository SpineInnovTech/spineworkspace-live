import Navigation from '@/components/landing/sections/Navigation';
import UseCaseSection from '@/components/landing/sections/UseCaseSection';
import TestimonialsSection from '@/components/landing/sections/TestimonialsSection';
import Footer from '@/components/landing/sections/Footer';
import { ArrowRight, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router';
import { APP_SIGNUP_URL } from '@/lib/app-urls';

const UseCasesPage = () => {
  return (
    <div className="min-h-screen bg-iw-bg">
      <Navigation />
      <main className="pt-20">
        {/* Hero Section */}
        <section className="py-16 lg:py-24 px-6 lg:px-12 border-b border-white/5">
          <div className="max-w-4xl mx-auto text-center">
            <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
              Use Cases
            </span>
            <h1 className="mt-6 font-display font-bold text-4xl lg:text-5xl text-iw-text">
              One platform.
              <br />
              <span className="text-iw-accent">Every department.</span>
            </h1>
            <p className="mt-6 text-lg text-iw-text-secondary max-w-2xl mx-auto">
              See exactly how IntegrateWise adapts to your team—whether you're in Revenue Ops, 
              Customer Success, Sales, or beyond.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href={APP_SIGNUP_URL}>
                <Button className="bg-iw-accent text-iw-bg font-semibold px-6 py-5 btn-lift">
                  <Building2 className="w-4 h-4 mr-2" />
                  Get started free
                </Button>
              </a>
              <Link to="/contact">
                <Button variant="outline" className="border-white/20 text-iw-text hover:bg-white/5 px-6 py-5">
                  Book a demo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <UseCaseSection />
        <TestimonialsSection />
      </main>
      <Footer />
    </div>
  );
};

export default UseCasesPage;
