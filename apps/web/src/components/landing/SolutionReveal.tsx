import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Zap, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FadeIn } from "../motion/AnimateIn";
import { Float } from "./MarketingHero";

export function SolutionReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section
      className="py-28 lg:py-36 relative overflow-hidden bg-gray-50 border-y border-gray-100"
      ref={ref}
    >
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Floating icon */}
          <Float delay={0} duration={4} y={10}>
            <motion.div
              className="w-20 h-20 rounded-3xl bg-[var(--iw-mkt-accent)] text-white flex items-center justify-center mx-auto mb-10 shadow-xl shadow-emerald-500/20"
              animate={{ rotate: [0, 3, -3, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            >
              <Zap className="h-9 w-9 fill-current" />
            </motion.div>
          </Float>

          <FadeIn className="flex justify-center">
            <Badge
              variant="outline"
              className="mb-6 border-[var(--iw-mkt-border)] text-[var(--iw-mkt-accent)] bg-[var(--iw-mkt-bg-secondary)]"
            >
              Not Another App
            </Badge>
          </FadeIn>

          <motion.h2
            className="text-3xl md:text-5xl lg:text-[3.5rem] font-bold tracking-tight mb-6 leading-[1.15]"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.15, duration: 0.8 }}
          >
            One workspace connecting everything.
          </motion.h2>

          <motion.div
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3 }}
          >
            <p className="mb-4">
              IntegrateWise sits between your tools and connects what they know.
            </p>
            <p className="mb-4 font-medium text-[var(--iw-mkt-text)]">
              CRM. Finance. Conversations. Product data. Support tickets.
            </p>
            <p>
              Everything flows into one shared understanding of your business. Instead of searching
              across apps, your workspace shows the full picture instantly.
            </p>
          </motion.div>

          {/* Value pills — floating */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-14 max-w-3xl mx-auto">
            {["Salesforce", "Tally", "WhatsApp", "Slack", "Shopify", "Jira", "200+ more"].map(
              (point, i) => (
                <Float key={point} delay={i * 0.3} duration={5 + i * 0.4} y={4}>
                  <motion.span
                    className="text-sm px-5 py-2.5 rounded-full bg-white border border-gray-200 text-muted-foreground hover:text-[var(--iw-mkt-accent)] hover:border-[var(--iw-mkt-border)] hover:bg-[var(--iw-mkt-bg-secondary)] transition-colors shadow-sm cursor-default inline-block font-medium"
                    initial={{ opacity: 0, y: 10 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.5 + i * 0.08 }}
                  >
                    {point}
                  </motion.span>
                </Float>
              )
            )}
          </div>

          {/* CTA */}
          <FadeIn
            delay={0.6}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                className="rounded-full px-8 shadow-lg bg-[var(--iw-mkt-accent)] hover:bg-[var(--iw-mkt-accent)] h-12 text-base"
              >
                See It In Action — Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
            <Link to="/platform">
              <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-base">
                How It Works
              </Button>
            </Link>
          </FadeIn>
        </motion.div>
      </div>
    </section>
  );
}
