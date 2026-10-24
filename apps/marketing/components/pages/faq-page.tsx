import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ROUTE_HERO } from "@/lib/route-content";
const QA = [
  ["What is SpineWorkspace?", "A shared workspace where people and AI work from permitted business context, prepare next steps and keep decisions connected to outcomes."],
  ["Does it replace our existing tools?", "Your CRM, support and finance systems retain their authoritative records. SpineWorkspace connects the context around the work."],
  ["What does the Twin do?", "It investigates permitted context and prepares summaries, drafts and proposals. People retain the decisions and approvals required by policy."],
  ["Who approves an action?", "Policy determines whether an operation is already authorized, needs a designated reviewer or must be blocked."],
  ["Does everyone see the same information?", "Views follow membership, role, source permissions and policy. A shared context does not remove access boundaries."],
  ["Can we reuse our AI host’s connections?", "Only through interfaces the host supports and authorizes. Connecting a host does not automatically expose its other apps, conversations or subscriptions."],
  ["Which tools and models are available?", "Availability depends on supported interfaces and provider permissions. We confirm your requirements during evaluation."],
  ["Is personal memory shared with the organization?", "Personal and shared knowledge have distinct scopes. Sharing requires authorization; confirm retention and data handling during evaluation."],
  ["What if information is missing?", "Source gaps, conflicts and uncertainty remain visible. An AI interpretation alone is not an accepted fact."],
  ["What counts as completion?", "Appropriate evidence from the relevant system. An acknowledged request, a partial result and a verified outcome remain distinct."],
  ["Which workflow should we start with?", "Account Success and Technical Account Success are the initial focus. We can assess a specific workflow from another team."],
  ["How do we begin, and what does it cost?", "Bring one workflow through Get started. We agree the supported scope, evaluation arrangement and commercial terms before you proceed."],
];
export function FaqPage() {
  return <ProductFrame><PageHero hero={{ ...ROUTE_HERO["/faq"], visualSlug: undefined, primary: undefined, secondary: undefined }} />
    <section className="ws-home-section ws-faq-compact" aria-label="Frequently asked questions"><div className="ws-faq">{QA.map(([question, answer]) => <details className="ws-faq-item" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="ws-final-cta ws-page-final-cta"><h2>Have another question?</h2><Link className="ws-btn ws-btn-primary" href="/contact">Ask us<ArrowRight size={16} aria-hidden="true" /></Link></section>
  </ProductFrame>;
}
