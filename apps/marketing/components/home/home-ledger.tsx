import type { ReactNode } from "react";
import localFont from "next/font/local";

import Link from "@/components/marketing-link";

import styles from "./home-ledger.module.css";

const ledgerFace = localFont({
  src: [
    {
      path: "../../fonts/AtkinsonHyperlegible-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/AtkinsonHyperlegible-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

type Action = { label: string; href: string };

export function HomeLedger({
  art,
  headline,
  subhead,
  tagline,
  primaryCta,
  secondaryCta,
}: {
  art: ReactNode;
  headline: ReactNode;
  subhead: string;
  tagline: string;
  primaryCta: Action;
  secondaryCta: Action;
}) {
  return (
    <section className={`ws-page-hero ${styles.ledger}`}>
      <div className={`${styles.sheet} mx-auto max-w-[1240px]`}>
        <div className={styles.binding} aria-hidden="true" />
        <div className={`ws-page-hero-copy ${styles.copy}`}>
          <h1 className={ledgerFace.className}>{headline}</h1>
          <p className={`ws-page-lead ${styles.lead}`}>{subhead}</p>
          <div className={styles.actions}>
            <Link href={primaryCta.href} className={styles.primary}>
              {primaryCta.label}
            </Link>
            <Link href={secondaryCta.href} className={styles.secondary}>
              {secondaryCta.label}
            </Link>
          </div>
          <p className={styles.tagline}>{tagline}</p>
        </div>
        <div className={styles.plate}>{art}</div>
      </div>
    </section>
  );
}
