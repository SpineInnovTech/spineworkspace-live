import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, Database, FileText, MessageSquare, Brain } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface SolutionSectionProps {
  className?: string;
}

const SolutionSection = ({ className = '' }: SolutionSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadlineRef = useRef<HTMLParagraphElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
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

      // Line draw animation
      const lineLength = lineRef.current?.getTotalLength() || 1000;
      gsap.set(lineRef.current, {
        strokeDasharray: lineLength,
        strokeDashoffset: lineLength,
      });

      // ENTRANCE (0-30%)
      scrollTl
        .fromTo(
          overlayRef.current,
          { opacity: 0.85 },
          { opacity: 0.6, ease: 'none' },
          0
        )
        .fromTo(
          labelRef.current,
          { y: -30, opacity: 0 },
          { y: 0, opacity: 1, ease: 'power2.out' },
          0.05
        )
        .fromTo(
          headlineRef.current,
          { y: '8vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'power2.out' },
          0.08
        )
        .fromTo(
          subheadlineRef.current,
          { y: '6vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'power2.out' },
          0.12
        )
        .fromTo(
          lineRef.current,
          { strokeDashoffset: lineLength },
          { strokeDashoffset: 0, ease: 'none' },
          0.1
        )
        .fromTo(
          categoriesRef.current?.children || [],
          { scale: 0.8, opacity: 0 },
          { scale: 1, opacity: 1, stagger: 0.02, ease: 'back.out(1.4)' },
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
          lineRef.current,
          { strokeDashoffset: 0 },
          { strokeDashoffset: -lineLength, ease: 'none' },
          0.75
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const categories = [
    { icon: Cpu, label: 'Tools', clarifier: 'Email, chat, CRM, support, billing, drives', color: 'text-iw-accent' },
    { icon: Brain, label: 'AI', clarifier: 'Claude, ChatGPT, and more, across your stack', color: 'text-purple-400' },
    { icon: Database, label: 'Data', clarifier: 'Metrics, events, and records from every system', color: 'text-blue-400' },
    { icon: FileText, label: 'Context', clarifier: 'Why decisions were made, not just what', color: 'text-green-400' },
    { icon: MessageSquare, label: 'Memory', clarifier: 'A long-term, searchable brain for your business', color: 'text-orange-400' },
  ];

  return (
    <section
      ref={sectionRef}
      id="solution"
      className={`section-pinned ${className}`}
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          backgroundImage: 'url(/workspace_context.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Dark Overlay */}
      <div ref={overlayRef} className="absolute inset-0 bg-iw-bg/55" />

      {/* Connection Line SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path
          ref={lineRef}
          d="M 10 50 Q 25 30, 40 50 T 70 50 T 90 50"
          className="connection-line"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center justify-center h-full px-6"
      >
        {/* Label */}
        <div ref={labelRef} className="mb-6">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            How It Works
          </span>
        </div>

        {/* Headline */}
        <h2
          ref={headlineRef}
          className="font-display font-bold text-display-lg text-iw-text text-center max-w-[85vw]"
        >
          Your tools, AI, and data
          <br />
          <span className="text-iw-accent">finally in one place.</span>
        </h2>

        {/* Subheadline */}
        <p
          ref={subheadlineRef}
          className="mt-8 text-lg text-iw-text-secondary text-center max-w-[56ch] leading-relaxed"
        >
          Stop copying between tabs. IntegrateWise brings everything together 
          so your team sees the same truth and acts with confidence.
        </p>

        {/* Categories with clarifiers */}
        <div
          ref={categoriesRef}
          className="mt-12 flex flex-wrap justify-center gap-4 lg:gap-6"
        >
          {categories.map((cat, index) => (
            <div
              key={index}
              className="flex flex-col items-center gap-2 p-4 lg:p-5 glass-card rounded-lg max-w-[180px] text-center"
            >
              <cat.icon className={`w-7 h-7 ${cat.color}`} />
              <span className="text-sm font-medium text-iw-text">{cat.label}</span>
              <span className="text-[11px] text-iw-text-secondary/80 leading-tight">
                {cat.clarifier}
              </span>
            </div>
          ))}
        </div>

        {/* Connection arrows */}
        <div className="mt-8 flex items-center gap-2 text-iw-text-secondary">
          <span className="font-mono text-xs">TOOLS</span>
          <span className="text-iw-accent">↔</span>
          <span className="font-mono text-xs">AI</span>
          <span className="text-iw-accent">↔</span>
          <span className="font-mono text-xs">DATA</span>
          <span className="text-iw-accent">↔</span>
          <span className="font-mono text-xs">CONTEXT</span>
          <span className="text-iw-accent">↔</span>
          <span className="font-mono text-xs">MEMORY</span>
        </div>

        {/* Plain-English explanation */}
        <p className="mt-6 text-sm text-iw-text-secondary/80 text-center max-w-[60ch]">
          <span className="text-iw-accent">Most tools only handle one or two of these.</span> We manage the 
          whole loop—your CRM, documents, and AI chats all feed into one consistent database 
          that every team can access and trust.
        </p>
      </div>
    </section>
  );
};

export default SolutionSection;
