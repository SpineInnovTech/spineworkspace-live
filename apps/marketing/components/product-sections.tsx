/**
 * Shared marketing sections. The product site keeps one small trust note that
 * every page shows at the foot of its content, stating the limits of the
 * claims made on the page (master section 26.F: never fabricate metrics,
 * logos, prices, certifications, availability, or "single source of truth").
 */

const TRUST_LINE =
  "Capabilities, availability and supported systems are confirmed per deployment during evaluation.";

const CLAIM_FOOTNOTE =
  "Illustrations are indicative. Source systems stay authoritative. Authority stays with people.";

export function ClaimNote() {
  return (
    <section className="ws-trust" aria-label="Limits of these claims">
      <p>{TRUST_LINE}</p>
      <p>{CLAIM_FOOTNOTE}</p>
    </section>
  );
}
