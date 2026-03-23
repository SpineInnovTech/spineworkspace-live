import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Unplug, AlertTriangle, Target, RefreshCw } from "lucide-react";
import { FadeIn } from "../motion/AnimateIn";
import { Badge } from "@/components/ui/badge";

/* ═══════════════════════════════════════════════════════════════════════
   Float — gentle anti-gravity drift on any element
   ═══════════════════════════════════════════════════════════════════════ */
export function Float({
  children,
  delay = 0,
  duration = 6,
  y = 10,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      animate={{ y: [-y / 2, y / 2, -y / 2] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

export function MarketingHero() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section
      ref={ref}
      className="relative pt-24 pb-20 lg:pt-32 lg:pb-40 overflow-hidden bg-iw-mkt-bg-secondary"
    >
      {/* Decorative background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-radial from-iw-mkt-accent-light to-transparent opacity-70" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Small floating badge */}
          <Float delay={0} duration={5} y={6}>
            <FadeIn className="mb-8 flex justify-center">
              <Badge
                variant="outline"
                className="text-iw-mkt-accent bg-white hover:bg-iw-mkt-bg-secondary border-iw-mkt-border px-4 py-1.5 text-sm font-medium rounded-full shadow-sm"
              >
                <span className="text-iw-mkt-accent mr-2 text-base leading-none">✨</span>
                Introducing IntegrateWise
              </Badge>
            </FadeIn>
          </Float>

          {/* BIG elegant headline */}
          <motion.h1
            className="text-5xl md:text-6xl lg:text-[5.5rem] font-bold tracking-tight mb-8 leading-[1.05]"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="text-iw-mkt-text">A workspace where all your</span>
            <br />
            <span className="text-iw-mkt-text">business tools </span>
            <span className="text-(--brand-accent)">finally work together.</span>
          </motion.h1>

          <FadeIn delay={0.3} className="max-w-3xl mx-auto mb-12">
            <p className="text-lg md:text-xl text-iw-mkt-text-secondary leading-relaxed font-medium">
              IntegrateWise connects your CRM, finance, conversations, and operations into one
              intelligent workspace that shows what matters and suggests the next best action—always
              waiting for your approval.
            </p>
          </FadeIn>

          {/* CTA Buttons */}
          <FadeIn
            delay={0.5}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="/app"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full bg-iw-mkt-accent hover:bg-iw-mkt-accent-hover text-white font-bold text-lg transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
            >
              Start Free Workspace <span className="ml-2 font-normal">→</span>
            </a>
            <a
              href="#spine"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full bg-white border border-iw-mkt-border hover:border-iw-mkt-accent hover:bg-iw-mkt-accent-light text-iw-mkt-text font-bold text-lg transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
            >
              See How It Works
            </a>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
