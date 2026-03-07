import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface TestimonialsSectionProps {
  className?: string;
}

const testimonials = [
  {
    quote:
      'IntegrateWise replaced five tools for us. The AI suggestions are uncannily accurate, and the approval workflow gives us confidence.',
    name: 'Sarah Chen',
    role: 'VP of Revenue Operations, Luminary SaaS',
  },
  {
    quote:
      'The universal data spine is game-changing. Every team sees the same truth, just rendered for their context. No more data silos.',
    name: 'Marcus Johnson',
    role: 'Chief Operating Officer, Nexus Digital',
  },
  {
    quote:
      'Finally, AI that waits for me. Every recommendation has full context and evidence. I actually trust these insights.',
    name: 'Elena Rodriguez',
    role: 'Head of Customer Success, Crescendo',
  },
];

const TestimonialsSection = ({ className = '' }: TestimonialsSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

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
        cardsRef.current?.children || [],
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.12,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardsRef.current,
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
      id="testimonials"
      className={`relative bg-iw-bg py-24 lg:py-32 border-t border-white/5 ${className}`}
    >
      <div className="w-full px-6 lg:px-12">
        <div ref={headerRef} className="text-center mb-14">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Testimonials
          </span>
          <h2 className="mt-6 font-display font-bold text-display-md text-iw-text">
            Loved by operators everywhere
          </h2>
          <p className="mt-4 text-lg text-iw-text-secondary max-w-2xl mx-auto">
            See what teams are saying about IntegrateWise.
          </p>
        </div>

        <div ref={cardsRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {testimonials.map((item) => (
            <div key={item.name} className="glass-card rounded-xl p-6 lg:p-7 border border-white/10">
              <p className="text-iw-text leading-relaxed">"{item.quote}"</p>
              <div className="mt-6 pt-4 border-t border-white/10">
                <div className="font-semibold text-iw-text">{item.name}</div>
                <div className="text-sm text-iw-text-secondary">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
