import type { CSSProperties } from "react";

const navigation = [
  "Home",
  "My Work",
  "Accounts",
  "Contacts",
  "Cases",
  "Projects",
  "Knowledge",
  "Twin",
  "Approvals",
  "Connections",
  "Settings",
];

const areas = [
  [
    "Operational Workbench",
    "Daily work, priorities, handoffs and entity context presented through role-aware projections.",
  ],
  [
    "Entity 360",
    "Accounts, contacts, cases, projects, activity and conversations normalized through Spine.",
  ],
  [
    "Twin and Knowledge",
    "Governed assistance, organizational memory, proposals and approval-led execution.",
  ],
  [
    "Workspace Administration",
    "Members, roles, connection permissions, approval policies, retention, billing and audit history.",
  ],
];

const styles: Record<string, CSSProperties> = {
  shell: { minHeight: "100vh", display: "grid", gridTemplateColumns: "240px 1fr" },
  sidebar: {
    borderRight: "1px solid var(--sidebar-border)",
    padding: "28px 20px",
    background: "var(--sidebar)",
  },
  brand: { fontSize: 18, fontWeight: 750, letterSpacing: "-0.02em", marginBottom: 6 },
  badge: {
    display: "inline-block",
    fontSize: 11,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "var(--accent-foreground)",
    border: "1px solid var(--ring)",
    borderRadius: 999,
    padding: "5px 9px",
    marginBottom: 26,
  },
  nav: { display: "grid", gap: 5 },
  navItem: {
    padding: "9px 11px",
    borderRadius: 8,
    color: "var(--sidebar-foreground)",
    fontSize: 14,
  },
  active: {
    background: "var(--sidebar-accent)",
    color: "var(--sidebar-accent-foreground)",
    border: "1px solid var(--sidebar-border)",
  },
  main: { padding: "44px", maxWidth: 1180 },
  eyebrow: {
    color: "var(--muted-foreground)",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  title: {
    fontSize: 42,
    lineHeight: 1.08,
    letterSpacing: "-0.04em",
    margin: "12px 0",
    color: "var(--foreground)",
  },
  intro: {
    maxWidth: 760,
    color: "var(--muted-foreground)",
    fontSize: 17,
    lineHeight: 1.65,
    margin: 0,
  },
  status: {
    marginTop: 30,
    padding: "15px 18px",
    border: "1px solid var(--border)",
    background: "var(--card)",
    borderRadius: 12,
    color: "var(--secondary-foreground)",
    fontSize: 14,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 16,
    marginTop: 28,
  },
  card: {
    border: "1px solid var(--border)",
    background: "var(--card)",
    borderRadius: 14,
    padding: 22,
  },
  cardTitle: { fontSize: 17, margin: "0 0 9px", color: "var(--foreground)" },
  cardText: { color: "var(--muted-foreground)", lineHeight: 1.55, fontSize: 14, margin: 0 },
};

export default function WorkspacePage() {
  return (
    <main style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>IntegrateWise</div>
        <div style={styles.badge}>Customer Workspace</div>
        <nav aria-label="Workspace" style={styles.nav}>
          {navigation.map((item, index) => (
            <div key={item} style={{ ...styles.navItem, ...(index === 0 ? styles.active : {}) }}>
              {item}
            </div>
          ))}
        </nav>
      </aside>

      <section style={styles.main}>
        <div style={styles.eyebrow}>Product experience plane</div>
        <h1 style={styles.title}>
          Perform the work.
          <br />
          Infrastructure stays out of the way.
        </h1>
        <p style={styles.intro}>
          This application is the complete customer-facing SpineWorkspace product. It presents
          Spine-backed work, knowledge and governed AI without exposing worker topology, queue
          internals or provider credentials.
        </p>

        <div style={styles.status}>
          Boundary established. Existing product routes remain in apps/web until each route is
          mapped and migrated with parity.
        </div>

        <div style={styles.grid}>
          {areas.map(([title, description]) => (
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
