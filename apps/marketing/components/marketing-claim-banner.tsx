import { MARKETING_CLAIM_FOOTNOTE } from "@/lib/marketing-site-copy";

export function MarketingClaimBanner() {
  return (
    <p className="marketing-claim-banner" role="note">
      {MARKETING_CLAIM_FOOTNOTE}
    </p>
  );
}
