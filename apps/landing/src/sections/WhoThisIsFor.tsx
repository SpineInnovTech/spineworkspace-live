import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TrendingUp, Users, Building2, Shield } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface WhoThisIsForProps {
  className?: string;
}

const WhoThisIsFor = ({ className = '' }: WhoThisIsForProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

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
            start: 'top 85%',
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
          stagger: 0.1,
          duration: 0.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardsRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const personas = [
    {
      icon: TrendingUp,
      title: 'Revenue & Sales Ops',
      description: 'Drowning in disconnected reports across CRM, spreadsheets, and BI tools',
    },
    {
      icon: Users,
      title: 'Customer Success',
      description: 'Hopping between tickets, email, calls, and health score dashboards',
    },
    {
      icon: Building2,
      title: 'Founders & Operators',
      description: 'Juggling 10+ tools and group chats to keep the business running',
    },
    {
      icon: Shield,
      title: 'IT & Data Teams',
      description: 'Trying to give everyone "one source of truth" without breaking things',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="who-for"
      className={`relative bg-iw-bg py-16 lg:py-20 border-y border-white/5 ${className}`}
    >
      <div className="w-full px-6 lg:px-12">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-10">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Perfect For
          </span>
          <h2 className="mt-4 font-display font-bold text-2xl lg:text-3xl text-iw-text">
            Who IntegrateWise is built for
          </h2>
        </div>

        {/* Persona cards */}
        <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {personas.map((persona) => (
            <div
              key={persona.title}
              className="p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/[0.07] transition-colors"
            >
              <div className="p-2.5 rounded-lg bg-iw-accent/20 w-fit mb-4">
                <persona.icon className="w-5 h-5 text-iw-accent" />
              </div>
              <h3 className="font-display font-semibold text-iw-text mb-2">
                {persona.title}
              </h3>
              <p className="text-sm text-iw-text-secondary leading-relaxed">
                {persona.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhoThisIsFor;
