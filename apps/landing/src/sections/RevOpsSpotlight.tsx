import { useRef, useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TrendingUp, Users, Zap, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

interface RevOpsSpotlightProps {
  className?: string;
}

const RevOpsSpotlight = ({ className = '' }: RevOpsSpotlightProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        cardRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const outcomes = [
    { icon: TrendingUp, value: '3.2x', label: 'Faster deal cycles', detail: 'From first contact to close' },
    { icon: Users, value: '92%', label: 'Forecast accuracy', detail: 'AI-powered predictions' },
    { icon: Zap, value: '41%', label: 'More visibility', detail: 'Into pipeline health' },
  ];

  const features = [
    'Deals, renewals, and expansion in one pipeline view',
    'AI spots risks and suggests next actions',
    'Cross-functional handoffs with full context',
    'Revenue dashboards that update automatically',
  ];

  return (
    <section
      ref={sectionRef}
      id="revops-spotlight"
      className={`relative bg-iw-bg py-24 lg:py-32 ${className}`}
    >
      <div className="w-full px-6 lg:px-12">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-12">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Example: Revenue Operations
          </span>
          <h2 className="mt-6 font-display font-bold text-display-md text-iw-text">
            See it in action.
            <br />
            <span className="text-iw-accent">One use case.</span>
          </h2>
          <p className="mt-4 text-lg text-iw-text-secondary max-w-2xl mx-auto">
            How a RevOps team uses IntegrateWise to unify sales, customer success, 
            and renewals into one coherent workflow.
          </p>
        </div>

        {/* Spotlight Card */}
        <div ref={cardRef} className="max-w-5xl mx-auto">
          <div className="glass-card rounded-2xl p-8 lg:p-12 border border-white/10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* Left: Outcomes */}
              <div>
                <h3 className="font-display font-semibold text-xl text-iw-text mb-6">
                  Real outcomes
                </h3>
                
                <div className="space-y-6">
                  {outcomes.map((outcome) => (
                    <div key={outcome.label} className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-iw-accent/20">
                        <outcome.icon className="w-5 h-5 text-iw-accent" />
                      </div>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-display font-bold text-2xl text-iw-accent">
                            {outcome.value}
                          </span>
                          <span className="font-medium text-iw-text">{outcome.label}</span>
                        </div>
                        <p className="text-sm text-iw-text-secondary">{outcome.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-white/10">
                  <Link to="/use-cases">
                    <Button className="bg-iw-accent text-iw-bg hover:bg-iw-accent/90">
                      See all use cases
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Right: Features */}
              <div>
                <h3 className="font-display font-semibold text-xl text-iw-text mb-6">
                  What RevOps gets
                </h3>
                
                <ul className="space-y-4">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <div className="p-1 rounded-full bg-emerald-500/20 mt-0.5">
                        <Check className="w-3 h-3 text-emerald-400" />
                      </div>
                      <span className="text-iw-text-secondary">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Mini testimonial */}
                <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-iw-text italic">
                    "We finally stopped asking 'what happened to that deal?' 
                    Everyone sees the same timeline."
                  </p>
                  <div className="mt-3 text-xs text-iw-text-secondary">
                    — VP Revenue Operations, B2B SaaS
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RevOpsSpotlight;
