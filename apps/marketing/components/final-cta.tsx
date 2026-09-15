"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion } from "framer-motion";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden" style={{ backgroundColor: "rgb(8, 7, 14)" }}>
      <div className="mx-auto max-w-[1100px] px-6 py-[100px] md:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
          className="relative mx-auto max-w-2xl text-center"
        >
          <h2 className="text-[40px] font-semibold tracking-[-0.05em] leading-[1.2] text-white sm:text-[48px] lg:text-[52px]">
            See your work with <span className="text-primary">context.</span>
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link
              href={MARKETING_POSITIONING.access.href}
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-[42px] rounded-xl px-6 text-[15px] font-semibold tracking-[-0.3px]",
              )}
              style={{
                background: "var(--gradient-primary)",
                border: "2px solid rgba(248,248,250,0.12)",
                boxShadow: "var(--shadow-button)",
              }}
            >
              {MARKETING_POSITIONING.access.label}
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
