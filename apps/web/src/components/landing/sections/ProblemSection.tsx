import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ProblemSectionProps {
  className?: string;
}

const ProblemSection = ({ className = '' }: ProblemSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadlineRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
        },
      });

      // ENTRANCE (0-30%)
      scrollTl
        .fromTo(
          overlayRef.current,
          { opacity: 0.9 },
          { opacity: 0.65, ease: 'none' },
          0
        )
        .fromTo(
          labelRef.current,
          { x: '-30vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'power2.out' },
          0
        )
        .fromTo(
          headlineRef.current,
          { y: '10vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'power2.out' },
          0.05
        )
        .fromTo(
          subheadlineRef.current,
          { y: '8vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'power2.out' },
          0.1
        )
        .fromTo(
          statsRef.current?.children || [],
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.03, ease: 'power2.out' },
          0.15
        );

      // SETTLE (30-70%): Hold

      // EXIT (70-100%)
      scrollTl
        .fromTo(
          contentRef.current,
          { y: 0, opacity: 1 },
          { y: '-12vh', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          overlayRef.current,
          { opacity: 0.65 },
          { opacity: 0.85, ease: 'none' },
          0.7
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const stats = [
    { 
      value: '$4.2T', 
      label: 'Annual productivity loss',
      source: 'McKinsey Global Institute, 2023',
      context: 'From fragmented data and tool switching across enterprises'
    },
    { 
      value: '40%', 
      label: 'Time lost to context switching',
      source: 'Harvard Business Review study',
      context: 'Knowledge workers switching between apps, CRMs, and docs'
    },
    { 
      value: '12+', 
      label: 'Average tools per team',
      source: 'Productiv 2024 State of SaaS',
      context: 'SaaS tools in mid-market companies, growing 15% yearly'
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="problem"
      className={`section-pinned ${className}`}
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          backgroundImage: 'url(/disconnected_apps.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Dark Overlay */}
      <div ref={overlayRef} className="absolute inset-0 bg-iw-bg/55" />

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center justify-center h-full px-6"
      >
        {/* Label */}
        <div ref={labelRef} className="mb-6">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            The Disconnection Tax
          </span>
        </div>

        {/* Headline */}
        <h2
          ref={headlineRef}
          className="font-display font-bold text-display-lg text-iw-text text-center max-w-[85vw]"
        >
          Your tools don't talk.
          <br />
          <span className="text-iw-text-secondary">You pay the price.</span>
        </h2>

        {/* Pain intro - every copy-paste is a tax */}
        <p
          ref={subheadlineRef}
          className="mt-8 text-lg text-iw-text-secondary text-center max-w-[60ch] leading-relaxed"
        >
          Every copy-paste, every "can you resend that?" and every "which tool was that in?" 
          is a hidden tax on your workday.
        </p>

        {/* Stats with methodology */}
        <div
          ref={statsRef}
          className="mt-10 flex flex-col sm:flex-row items-start gap-8 sm:gap-12"
        >
          {stats.map((stat, index) => (
            <div key={index} className="text-center max-w-[200px]">
              <div className="font-display font-bold text-4xl lg:text-5xl text-iw-accent">
                {stat.value}
              </div>
              <div className="mt-2 text-sm text-iw-text font-medium">
                {stat.label}
              </div>
              <div className="mt-1 text-xs text-iw-text-secondary leading-relaxed">
                {stat.context}
              </div>
              <div className="mt-2 text-[10px] text-iw-text-secondary/60 font-mono uppercase tracking-wider">
                Source: {stat.source}
              </div>
            </div>
          ))}
        </div>

        {/* Outcome bridge - pain to solution */}
        <p className="mt-10 text-center text-iw-text-secondary max-w-[60ch]">
          <span className="text-iw-accent font-medium">IntegrateWise cuts this "disconnection tax"</span> by turning scattered tools 
          into one connected workspace—without replacing what you already use.
        </p>
      </div>
    </section>
  );
};

export default ProblemSection;
