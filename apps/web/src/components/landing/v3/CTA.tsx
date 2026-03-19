import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Sparkles, Shield, Zap } from "lucide-react";
import { Link } from "react-router";

export function CTA() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section ref={ref} className="py-32 bg-background relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Start free — no credit card required</span>
          </motion.div>

          {/* Headline */}
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-foreground">
            Ready to unify your
            <br />
            <span className="text-primary">operational intelligence?</span>
          </h2>

          {/* Subheadline */}
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Join account-centric teams using the Spine to connect fragmented systems, 
            surface signals, and make AI useful through governed action.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              to="/signup"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5"
            >
              Start Free Workspace
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/who-its-for"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-all duration-300 border border-border hover:-translate-y-0.5"
            >
              See Who It's For
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-6 text-muted-foreground">
            {[
              { icon: Shield, text: "SOC 2 Compliant" },
              { icon: Zap, text: "5-min setup" },
              { icon: Sparkles, text: "Free forever plan" },
            ].map((badge) => (
              <div key={badge.text} className="flex items-center gap-2 text-sm">
                <badge.icon className="w-4 h-4" />
                <span>{badge.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Footer Brand */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
          className="mt-20 pt-12 border-t border-border text-center"
        >
          <p className="text-sm text-muted-foreground mb-4">
            The Knowledge Workspace empowered by AI and the Spine
          </p>
          <div className="inline-flex items-center gap-2 text-2xl font-bold text-foreground">
            <span>IntegrateWise</span>
            <span className="text-primary">.</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
