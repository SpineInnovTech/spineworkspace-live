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
      'IntegrateWise replaced five tools for us. We cut deal cycle time by 35% and finally have one source of truth across sales and customer success.',
    name: 'Sarah Chen',
    role: 'VP of Revenue Operations',
    company: 'Series B SaaS',
    metric: '35% faster deal cycles',
    industry: 'Revenue Operations',
    before: 'Five tools, manual updates between teams, weekly "data reconciliation" meetings',
    after: 'One connected workspace, live context, approvals in-line with work',
  },
  {
    quote:
      'We eliminated the daily 2-hour context-switching ritual. Our team now makes decisions in minutes instead of days because everyone sees the same data.',
    name: 'Marcus Johnson',
    role: 'Chief Operating Officer',
    company: 'Growth-stage startup',
    metric: '40% less meeting time',
    industry: 'Business Operations',
    before: 'Daily 2-hour context-switching ritual, decisions took days',
    after: 'Decisions in minutes, everyone sees the same data instantly',
  },
  {
    quote:
      'The approval workflow is exactly what we needed. AI surfaces risks, but humans stay in control. We caught three churn risks early and saved $400K in ARR.',
    name: 'Elena Rodriguez',
    role: 'Head of Customer Success',
    company: 'Mid-market platform',
    metric: '$400K ARR saved',
    industry: 'Customer Success',
    before: 'Churn risks discovered too late, reactive firefighting',
    after: 'AI spots risks early, team approves actions proactively',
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
            <div key={item.name} className="glass-card rounded-xl p-6 lg:p-7 border border-white/10 flex flex-col">
              {/* Metric badge */}
              <div className="mb-4">
                <span className="px-3 py-1.5 rounded-full bg-iw-accent/20 border border-iw-accent/30 text-iw-accent text-xs font-semibold">
                  {item.metric}
                </span>
              </div>
              
              <p className="text-iw-text leading-relaxed flex-grow">"{item.quote}"</p>
              
              {/* Before/After story */}
              <div className="mt-4 p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-start gap-2 mb-2">
                  <span className="text-[10px] uppercase tracking-wider text-iw-text-secondary/60">Before</span>
                  <span className="text-xs text-iw-text-secondary/80 leading-relaxed">{item.before}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-iw-accent">After</span>
                  <span className="text-xs text-iw-text leading-relaxed">{item.after}</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  {/* Avatar placeholder */}
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <span className="text-iw-accent font-semibold text-sm">
                      {item.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-iw-text">{item.name}</div>
                    <div className="text-sm text-iw-text-secondary">{item.role}</div>
                    <div className="text-xs text-iw-accent/80">{item.company}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
