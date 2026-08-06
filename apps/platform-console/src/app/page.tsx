/**
 * PLACEHOLDER — NOT A SHIPPING SURFACE.
 *
 * This page renders a hardcoded navigation array and inline-styled cards. It
 * reads no data, calls no Gateway, and resolves no identity. Its own copy says
 * "route migration will be attached", which never happened.
 *
 * `apps/platform` is the real operator UI: it has a shell, session resolution,
 * approvals, governance and connector surfaces. Two apps claiming the operator
 * surface is the duplication the Product–Platform Law exists to prevent, and
 * the static one is not the one to keep.
 *
 * Do not build on this. Either fold anything useful into `apps/platform` and
 * delete this app, or make it a real projection consumer — but it must not
 * remain a mockup that looks like a product in a demo.
 *
 * The navigation below is illustrative only. It is NOT the Gateway's
 * server-authoritative navigation and must never be treated as such.
 */

import type { CSSProperties } from "react";

const navigation = [
  "Overview",
  "Organizations",
  "Identity",
  "Connections",
  "Connectors",
  "Spine",
  "Projections",
  "Capabilities",
  "AI",
  "Workers",
  "Workflows",
  "Governance",
  "Observability",
  "Infrastructure",
  "Configuration",
];

const domains = [
  ["Integration Manager", "Provider definitions, OAuth applications, adapters, manifests, scopes and tenant policy."],
  ["AI and Gateway", "Model routing, AI Gateway policy, worker execution and governed service access."],
  ["Spine and Projections", "Ingestion health, canonical entities, projection delivery and capability resolution."],
  ["Platform Operations", "Queues, workflows, deployments, environments, feature flags, billing and audit."],
];

const styles: Record<string, CSSProperties> = {
  shell: { minHeight: "100vh", display: "grid", gridTemplateColumns: "260px 1fr" },
  sidebar: { borderRight: "1px solid #273229", padding: "28px 20px", background: "#0e1511" },
  brand: { fontSize: 18, fontWeight: 750, letterSpacing: "-0.02em", marginBottom: 6 },
  badge: { display: "inline-block", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "#9fc7a7", border: "1px solid #35523b", borderRadius: 999, padding: "5px 9px", marginBottom: 26 },
  nav: { display: "grid", gap: 5 },
  navItem: { padding: "9px 11px", borderRadius: 8, color: "#aeb9b0", fontSize: 14 },
  active: { background: "#18231b", color: "#f2f7f3", border: "1px solid #2b3b2e" },
  main: { padding: "44px", maxWidth: 1180 },
  eyebrow: { color: "#91b999", fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" },
  title: { fontSize: 42, lineHeight: 1.08, letterSpacing: "-0.04em", margin: "12px 0" },
  intro: { maxWidth: 760, color: "#aeb9b0", fontSize: 17, lineHeight: 1.65, margin: 0 },
  status: { marginTop: 30, padding: "15px 18px", border: "1px solid #2f4634", background: "#121d15", borderRadius: 12, color: "#b9d6bf", fontSize: 14 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginTop: 28 },
  card: { border: "1px solid #28342b", background: "#101612", borderRadius: 14, padding: 22 },
  cardTitle: { fontSize: 17, margin: "0 0 9px", color: "#edf3ee" },
  cardText: { color: "#9ea9a0", lineHeight: 1.55, fontSize: 14, margin: 0 },
};

export default function PlatformConsolePage() {
  return (
    <main style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>IntegrateWise</div>
        <div style={styles.badge}>Platform Control Plane</div>
        <nav aria-label="Platform Console" style={styles.nav}>
          {navigation.map((item, index) => (
            <div key={item} style={{ ...styles.navItem, ...(index === 0 ? styles.active : {}) }}>
              {item}
            </div>
          ))}
        </nav>
      </aside>

      <section style={styles.main}>
        <div style={styles.eyebrow}>Internal operator surface</div>
        <h1 style={styles.title}>Operate the platform.<br />Do not perform customer work here.</h1>
        <p style={styles.intro}>
          This application is the administrative projection of IntegrateWise platform services. It is reserved for platform operators, support engineers and delegated administrators.
        </p>

        <div style={styles.status}>
          Boundary established. Service projections and route migration will be attached without importing customer-workspace navigation.
        </div>

        <div style={styles.grid}>
          {domains.map(([title, description]) => (
            <article key={title} style={styles.card}>
              <h2 style={styles.cardTitle}>{title}</h2>
              <p style={styles.cardText}>{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
