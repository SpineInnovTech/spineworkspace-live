import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ROUTE_HERO } from "@/lib/route-content";
const LAYERS = [
  ["Systems of record", "Authoritative records", "The context around the record"],
  ["Integration and automation", "Supported operations", "The purpose, approval and outcome"],
  ["Dashboards and reports", "Measures and status", "The decision and next step"],
  ["AI assistants", "Investigation and drafting", "Permitted evidence and bounded action"],
  ["Task tools", "Ownership and progress", "The decision behind the handoff"],
];
export function ComparePage() {
  return <ProductFrame><PageHero hero={ROUTE_HERO["/compare"]} />
    <section className="ws-home-section" aria-labelledby="compare-title"><div className="ws-section-intro"><h2 id="compare-title">A workspace around your existing systems.</h2></div>
      <div className="ws-compare-scroll"><table className="ws-simple-table"><thead><tr><th>Existing layer</th><th>Its role</th><th>SpineWorkspace adds</th></tr></thead><tbody>{LAYERS.map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={cell}>{cell}</th> : <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>
      <p className="ws-demo-caption">Use this framework to assess your own tools. Capabilities vary by product and deployment.</p>
    </section><section className="ws-final-cta ws-page-final-cta"><h2>Follow one decision through the work.</h2><Link className="ws-btn ws-btn-primary" href="/demo">See the example<ArrowRight size={16} aria-hidden="true" /></Link></section>
  </ProductFrame>;
}
