import { useEffect, useRef, useLayoutEffect } from 'react';
import { Link } from 'react-router';
import { APP_SIGNUP_URL } from '@/lib/app-urls';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  className?: string;
}

const HeroSection = ({ className = '' }: HeroSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadlineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  // Auto-play entrance animation on load
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Initial states
      gsap.set([labelRef.current, headlineRef.current, subheadlineRef.current, ctaRef.current], {
        opacity: 0,
        y: 24,
      });
      gsap.set(overlayRef.current, { opacity: 1 });

      // Entrance sequence
      tl.to(overlayRef.current, { opacity: 0.55, duration: 0.8 })
        .to(labelRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
        .to(headlineRef.current, { opacity: 1, y: 0, duration: 0.8 }, '-=0.3')
        .to(subheadlineRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3');
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Scroll-driven exit animation
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
          onLeaveBack: () => {
            // Reset elements when scrolling back to top
            gsap.to([labelRef.current, headlineRef.current, subheadlineRef.current, ctaRef.current], {
              opacity: 1,
              y: 0,
              duration: 0.3,
            });
            gsap.to(bgRef.current, { scale: 1, duration: 0.3 });
            gsap.to(overlayRef.current, { opacity: 0.55, duration: 0.3 });
          },
        },
      });

      // ENTRANCE (0-30%): Hold - entrance already handled by load animation
      // SETTLE (30-70%): Static

      // EXIT (70-100%)
      scrollTl
        .fromTo(
          contentRef.current,
          { y: 0, opacity: 1 },
          { y: '-18vh', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          bgRef.current,
          { scale: 1 },
          { scale: 1.06, ease: 'none' },
          0.7
        )
        .fromTo(
          overlayRef.current,
          { opacity: 0.55 },
          { opacity: 0.75, ease: 'none' },
          0.7
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className={`section-pinned ${className}`}
    >
      {/* Background Image with loading state */}
      <div
        ref={bgRef}
        className="absolute inset-0 w-full h-full bg-iw-bg-secondary"
      >
        <img
          src="/hero_cables.png"
          alt=""
          className="w-full h-full object-cover"
          loading="eager"
          decoding="async"
        />
      </div>

      {/* Dark Overlay */}
      <div ref={overlayRef} className="absolute inset-0 bg-iw-bg/80" />

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center justify-center h-full px-6"
      >
        {/* Micro Label */}
        <div
          ref={labelRef}
          className="absolute top-[7vh] left-1/2 -translate-x-1/2"
        >
          <span className="font-mono text-xs tracking-[0.2em] text-iw-text-secondary uppercase">
            IntegrateWise
          </span>
        </div>

        {/* Headline */}
        <h1
          ref={headlineRef}
          className="font-display font-bold text-display-xl text-iw-text text-center max-w-[92vw]"
        >
          Stop losing context across
          <br />
          <span className="text-iw-accent">your CRM, docs, and AI tools.</span>
        </h1>

        {/* AI-powered workspace - plain language first */}
        <p
          ref={subheadlineRef}
          className="mt-8 text-lg lg:text-xl text-iw-text-secondary text-center max-w-[70ch] leading-relaxed"
        >
          An <span className="text-iw-text">AI-powered workspace</span> that connects your apps, AI, and documents into one place—
          so everything you already use finally works together.
        </p>

        {/* SEO one-liner - context-aware workspace */}
        <p className="mt-4 text-sm text-iw-text-secondary/70 text-center max-w-[65ch]">
          Connect tools like Gmail, Slack, drives, CRM, and AI into a single, 
          context-aware workspace that remembers decisions and reduces copy-pasting.
        </p>

        {/* Concrete examples - what you'll see on screen */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="text-iw-accent text-2xl mb-2">📊</div>
            <p className="text-sm text-iw-text-secondary">
              <span className="text-iw-text font-medium">One pipeline view</span><br />
              Instead of 12 dashboards
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="text-iw-accent text-2xl mb-2">⚡</div>
            <p className="text-sm text-iw-text-secondary">
              <span className="text-iw-text font-medium">AI risk alerts</span><br />
              With evidence you can verify
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="text-iw-accent text-2xl mb-2">✅</div>
            <p className="text-sm text-iw-text-secondary">
              <span className="text-iw-text font-medium">Approve or reject</span><br />
              One click, actions execute
            </p>
          </div>
        </div>

        {/* Value prop pills - SEO friendly */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary">
            <span className="text-iw-accent font-medium">For:</span> RevOps, CS, Sales
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary">
            <span className="text-iw-accent font-medium">Result:</span> Reduce context switching
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary">
            <span className="text-iw-accent font-medium">Trust:</span> You approve every action
          </span>
        </div>

        {/* CTA Buttons - persona-based */}
        <div
          ref={ctaRef}
          className="absolute bottom-[10vh] left-1/2 -translate-x-1/2 flex flex-col sm:flex-row items-center gap-4"
        >
          <Link to="/contact">
            <Button
              size="lg"
              className="bg-iw-accent text-iw-bg font-semibold px-8 py-6 text-base btn-lift"
            >
              <Rocket className="mr-2 w-5 h-5" />
              Book a demo
            </Button>
          </Link>
          <a href={APP_SIGNUP_URL}>
            <Button
              variant="outline"
              size="lg"
              className="border-white/20 text-iw-text hover:bg-white/5 px-8 py-6 text-base"
            >
              Start free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
