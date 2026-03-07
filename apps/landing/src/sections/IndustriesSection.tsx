import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface IndustriesSectionProps {
  className?: string;
}

const industries = [
  'SaaS',
  'Gaming',
  'Education',
  'Healthcare',
  'Finance',
  'Retail',
  'Manufacturing',
  'Media',
  'Logistics',
  'Real Estate',
];

const IndustriesSection = ({ className = '' }: IndustriesSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 30, opacity: 0 },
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
        chipsRef.current?.children || [],
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.05,
          duration: 0.45,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: chipsRef.current,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="industries"
      className={`relative bg-iw-bg py-24 lg:py-28 border-t border-white/5 ${className}`}
    >
      <div className="w-full px-6 lg:px-12">
        <div ref={headerRef} className="text-center mb-12">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Industries
          </span>
          <h2 className="mt-6 font-display font-bold text-display-md text-iw-text">
            Sector-agnostic.
            <span className="text-iw-accent"> Sector-aware.</span>
          </h2>
          <p className="mt-4 text-lg text-iw-text-secondary max-w-3xl mx-auto">
            Same architecture, same modules, adapted terminology, entities, and KPIs for your industry.
          </p>
        </div>

        <div ref={chipsRef} className="max-w-5xl mx-auto flex flex-wrap justify-center gap-3">
          {industries.map((industry) => (
            <div
              key={industry}
              className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary hover:text-iw-text hover:bg-white/10 transition-colors"
            >
              {industry}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default IndustriesSection;
