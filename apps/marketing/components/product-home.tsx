import { HomeLedger } from "@/components/home/home-ledger";
import styles from "@/components/home/home-ledger.module.css";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { HomeMarquee } from "@/components/home/home-marquee";
import {
  FeatureBento,
  MarketingClose,
  SolutionLinks,
} from "@/components/marketing/visual-sections";
import { ClaimNote } from "@/components/product-sections";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function ProductHome() {
  const { platform } = MARKETING_POSITIONING;

  return (
    <>
      <HomeLedger
        art={<HomeHeroPreview />}
        headline={
          <>
            <span className="block">Humans govern the business.</span>
            <span className={`${styles.accent} block`}>AI helps the work.</span>
          </>
        }
        subhead="SpineWorkspace is where humans and AI share one governed view of the business. Your existing tools keep the record. Your Twin prepares the next step. You decide. The story continues."
        tagline="Source systems stay authoritative. Authority stays with people. Context stays with the work."
        primaryCta={{ label: "Get started", href: "/get-started" }}
        secondaryCta={{ label: "See how it works", href: "/how-it-works" }}
      />

      <section className={styles.register} aria-labelledby="platform-pillars">
        <div className={`${styles.registerInner} mx-auto max-w-[1120px]`}>
          <h2 id="platform-pillars">{platform.heading}</h2>
          <p className={styles.dek}>{platform.headline}</p>
          <ol className={styles.loop}>
            {platform.loop.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <dl className={styles.rows}>
            {platform.pillars.map((pillar) => (
              <div key={pillar.term} className={styles.row}>
                <dt className={styles.term}>{pillar.term}</dt>
                <dd className={styles.body}>{pillar.body}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.closeLine}>{platform.closingLine}</p>
        </div>
      </section>

      <HomeMarquee />
      <FeatureBento />
      <SolutionLinks />
      <MarketingClose />
      <ClaimNote />
    </>
  );
}
