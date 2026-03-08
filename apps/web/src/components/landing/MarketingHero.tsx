import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Unplug, AlertTriangle, Target, RefreshCw } from "lucide-react";
import { FadeIn } from "../motion/AnimateIn";
import { Badge } from "@/components/ui/badge";

/* ═══════════════════════════════════════════════════════════════════════
   Float — gentle anti-gravity drift on any element
   ═══════════════════════════════════════════════════════════════════════ */
export function Float({ children, delay = 0, duration = 6, y = 10, className = "" }: {
  children: React.ReactNode; delay?: number; duration?: number; y?: number; className?: string;
}) {
  return (
    <motion.div className={className}
      animate={{ y: [-y / 2, y / 2, -y / 2] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >{children}</motion.div>
  );
}

export function MarketingHero() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section ref={ref} className="relative pt-24 pb-20 lg:pt-40 lg:pb-32 overflow-hidden bg-white">
      {/* Decorative background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-50 rounded-full blur-3xl opacity-50 transform translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-50 rounded-full blur-3xl opacity-50 transform -translate-x-1/3 translate-y-1/3" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Small floating badge */}
          <Float delay={0} duration={5} y={6}>
            <FadeIn className="mb-8 flex justify-center">
              <Badge variant="secondary" className="text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-4 py-1.5 text-sm">
                <Unplug className="h-4 w-4 mr-2 inline" />
                The Disconnection Era
              </Badge>
            </FadeIn>
          </Float>

          {/* BIG elegant headline */}
          <motion.h1
            className="text-4xl md:text-5xl lg:text-[4rem] font-bold tracking-tight mb-6 leading-[1.12] text-foreground"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            Your Tools Don't Talk
            <br className="hidden sm:block" />
            to Each Other.
            <br className="hidden sm:block" />
            <span className="text-muted-foreground/70">You Do. All Day.</span>
          </motion.h1>

          <FadeIn delay={0.3} className="max-w-2xl mx-auto mb-14">
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Two phones. Three chat apps. Four storage drives. Five AI tools.
              Fifteen browser tabs. Zero connected outcome. Sound familiar?
            </p>
          </FadeIn>

          {/* Stat cards — floating gently */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-16"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.5 }}
          >
            {[
              { number: "15+", label: "Tools per person daily", icon: Unplug, d: 0 },
              { number: "4hrs", label: "Lost to context-switching", icon: RefreshCw, d: 0.8 },
              { number: "73%", label: "Of data sits disconnected", icon: AlertTriangle, d: 1.6 },
              { number: "$0", label: "Connected outcome", icon: Target, d: 2.4 },
            ].map((stat, i) => (
              <Float key={stat.label} delay={stat.d} duration={5 + i * 0.5} y={8}>
                <motion.div
                  className="px-4 py-6 rounded-2xl bg-white border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow group cursor-default"
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  whileHover={{ y: -3 }}
                >
                  <stat.icon className="h-5 w-5 mx-auto mb-3 text-emerald-500/50 group-hover:text-emerald-600 transition-colors" />
                  <p className="text-3xl font-bold tracking-tight text-foreground mb-1">{stat.number}</p>
                  <p className="text-[12px] font-medium text-muted-foreground">{stat.label}</p>
                </motion.div>
              </Float>
            ))}
          </motion.div>

          {/* The diagnosis — simple, elegant */}
          <FadeIn delay={0.7} className="flex justify-center">
            <motion.div
              className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gray-50 border border-gray-200 text-muted-foreground font-medium text-sm shadow-sm"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.div
                className="w-2.5 h-2.5 rounded-full bg-red-500"
                animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              The tools are not broken. The connections between them are.
            </motion.div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
