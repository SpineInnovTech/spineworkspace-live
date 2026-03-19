/**
 * CTA Section — Final Call to Action
 */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Sparkles, Shield, Zap } from "lucide-react";
import { Link } from "react-router";

export function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section
      ref={ref}
      className="py-20 lg:py-32"
      style={{ background: "#FFFFFF" }}
    >
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Pre-headline */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ background: "rgba(65, 84, 163, 0.1)" }}
          >
            <Sparkles className="w-4 h-4" style={{ color: "#4154A3" }} />
            <span className="text-sm font-medium" style={{ color: "#4154A3" }}>
              Start free — no credit card required
            </span>
          </motion.div>

          {/* Headline */}
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6"
            style={{ color: "#1B2544" }}
          >
            Ready to unify your
            <br />
            <span style={{ color: "#4154A3" }}>operational intelligence?</span>
          </h2>

          {/* Subheadline */}
          <p
            className="text-lg lg:text-xl mb-10 max-w-2xl mx-auto"
            style={{ color: "#5F6E93" }}
          >
            Join account-centric teams using the Spine to connect fragmented systems, 
            surface signals, and make AI useful through governed action.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
              style={{
                background: "#4154A3",
                color: "#FFFFFF",
              }}
            >
              Start Free Workspace
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/who-its-for"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
              style={{
                background: "#FFFFFF",
                color: "#475578",
                border: "1px solid #D5DAE5",
              }}
            >
              See Who It's For
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-6">
            {[
              { icon: Shield, text: "SOC 2 Compliant" },
              { icon: Zap, text: "5-min setup" },
              { icon: Sparkles, text: "Free forever plan" },
            ].map((badge, i) => (
              <div
                key={badge.text}
                className="flex items-center gap-2 text-sm"
                style={{ color: "#7B8AAD" }}
              >
                <badge.icon className="w-4 h-4" />
                <span>{badge.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bottom decorative element */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-20 pt-12 border-t text-center"
          style={{ borderColor: "#E8ECF2" }}
        >
          <p className="text-sm mb-4" style={{ color: "#7B8AAD" }}>
            The Knowledge Workspace empowered by AI and the Spine
          </p>
          <div
            className="inline-flex items-center gap-2 text-lg font-semibold"
            style={{ color: "#1B2544" }}
          >
            <span>IntegrateWise</span>
            <span style={{ color: "#EB4379" }}>.</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
