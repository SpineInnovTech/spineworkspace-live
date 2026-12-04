import Link from "next/link";

import { SERVICE_INVENTORY, serviceRows, summariseServices } from "@/lib/services/service-inventory";
import styles from "./operator-console.module.css";

/**
 * Operator Console — the platform's own operating surface, internal-control only.
 *
 * Surface: **Operate**. An administrator reads the estate and acts on it, so the composition is a ledger — instrument
 * strip, attention queue, availability rail, estate table — rather than a marketing dashboard. It is deliberately
 * dark and dense (the approved operator system, distinct from every customer surface) so nobody mistakes staff
 * tooling for their own workspace.
 *
 * Every figure is derived from the committed service inventory: `services/<worker>/wrangler.toml`, deployment
 * ownership and MCP registry states. None of it is a runtime observation, and the console says so in place instead of
 * implying health. Actions render disabled with the reason attached, because the management contract does not exist.
 */

const RUNGS = [
  { id: "declared", label: "Declared", note: "wrangler.toml present" },
  { id: "discovered", label: "Discovered", note: "config parsed" },
  { id: "deployed", label: "Deployed", note: "declares an environment" },
  { id: "bound", label: "Bound", note: "declares service bindings" },
  { id: "authenticated", label: "Authenticated", note: "no actor read" },
  { id: "executable", label: "Executable", note: "no management API" },
  { id: "verified", label: "Verified", note: "no health observation" },
] as const;

type RungId = (typeof RUNGS)[number]["id"];

function rungCounts(): Record<RungId, number> {
  const services = SERVICE_INVENTORY.services;
  return {
    declared: services.length,
    discovered: services.filter((service) => Boolean(service.config)).length,
    deployed: services.filter((service) => service.environments.length > 0).length,
    bound: services.filter((service) => service.bindings.service > 0).length,
    authenticated: 0,
    executable: 0,
    verified: services.filter((service) => !/unverified/i.test(service.runtimeVerification)).length,
  };
}

type Severity = "blocking" | "watch" | "note";

interface AttentionItem {
  id: string;
  severity: Severity;
  subject: string;
  detail: string;
  source: string;
  workers?: string[];
}

const SEVERITY_LABEL: Record<Severity, string> = { blocking: "blocking", watch: "watch", note: "note" };
const SEVERITY_CLASS: Record<Severity, string> = {
  blocking: styles.blocking,
  watch: styles.watch,
  note: styles.noteState,
};

function attentionQueue(): AttentionItem[] {
  const services = SERVICE_INVENTORY.services;
  const items: AttentionItem[] = [];

  const outside = services.filter((service) => !service.releaseUnit);
  if (outside.length) {
    items.push({
      id: "outside-release",
      severity: "blocking",
      subject: `${outside.length} service${outside.length === 1 ? "" : "s"} outside the release pipeline`,
      detail: "Bitbucket Pipelines is the only authorised release path, so these cannot ship.",
      workers: outside.map((service) => service.worker),
      source: "config/deployments/deployment-ownership.json",
    });
  }

  const noEnvironment = services.filter((service) => service.environments.length === 0);
  if (noEnvironment.length) {
    items.push({
      id: "no-environment",
      severity: "watch",
      subject: `${noEnvironment.length} service${noEnvironment.length === 1 ? "" : "s"} declare no environment`,
      detail: "Without an environment block there is nothing to deploy.",
      workers: noEnvironment.map((service) => service.worker),
      source: "services/<worker>/wrangler.toml",
    });
  }

  const noMain = services.filter((service) => !service.main);
  if (noMain.length) {
    items.push({
      id: "no-main",
      severity: "watch",
      subject: `${noMain.length} service${noMain.length === 1 ? "" : "s"} declare no entrypoint`,
      detail: "A Worker with no main module has no code to run.",
      workers: noMain.map((service) => service.worker),
      source: "services/<worker>/wrangler.toml",
    });
  }

  const noAccount = services.filter((service) => !service.accountId);
  if (noAccount.length) {
    items.push({
      id: "no-account",
      severity: "blocking",
      subject: `${noAccount.length} service${noAccount.length === 1 ? "" : "s"} declare no Cloudflare account`,
      detail: "A Worker with no account id cannot be deployed or read back.",
      workers: noAccount.map((service) => service.worker),
      source: "services/<worker>/wrangler.toml",
    });
  }

  const withRegistry = services.filter((service) => service.mcpRegistryState);
  if (withRegistry.length) {
    items.push({
      id: "mcp-declared",
      severity: "note",
      subject: `${withRegistry.length} service${withRegistry.length === 1 ? "" : "s"} carry an MCP registry state`,
      detail:
        "A registry entry is a publication fact. It does not prove the tool answers, is authorised, or is reachable from a host.",
      source: "MCP registry",
    });
  }

  items.push({
    id: "runtime-unobserved",
    severity: "blocking",
    subject: "Runtime unobserved across the estate",
    detail:
      "Health, deployed version, error rate and latency need the operations services read contract. Until it exists, no number on this console is a measurement.",
    source: "unbuilt contract",
  });

  return items;
}

const UNBUILT_CONTRACTS = [
  {
    path: "GET /api/v1/operations/services",
    why: "Health, deployed version and last deploy time for every worker.",
  },
  { path: "GET /api/v1/operations/services/:id/logs", why: "Recent logs, scoped to one worker." },
  { path: "GET /api/v1/operations/services/:id/metrics", why: "Requests, errors and latency over time." },
  { path: "POST /api/v1/operations/services/:id/restart", why: "Management action. Needs one-approval governance." },
];

function Action({ label, reason, id }: { label: string; reason: string; id: string }) {
  return (
    <button type="button" disabled aria-describedby={id} title={reason} className={styles.action}>
      {label}
      <span id={id} hidden>
        {reason}
      </span>
    </button>
  );
}

export function OperatorConsole() {
  const summary = summariseServices();
  const rows = serviceRows();
  const counts = rungCounts();
  const attention = attentionQueue();

  return (
    <div className={styles.surface}>
      <header className={styles.head}>
        <nav aria-label="Breadcrumb" className={`${styles.mono} ${styles.muted}`}>
          <Link href="/" className="underline-offset-2 hover:underline">
            Platform
          </Link>{" "}
          › Operator Console
        </nav>
        <div className={styles.headRow}>
          <h1 className={styles.title}>Operator Console</h1>
          <div className={styles.badges}>
            <span className={`${styles.badge} ${styles.badgeSky}`}>internal control</span>
            <span className={styles.badge}>read only</span>
            <span className={styles.badge}>admin</span>
          </div>
        </div>
        <p className={styles.subtitle}>
          The platform&apos;s own estate, read from configuration. Nothing on this console is a runtime observation,
          and no action here can change a service.
        </p>
      </header>

      <dl className={styles.strip}>
        <div className={styles.cell}>
          <dt className={styles.cellLabel}>Services</dt>
          <dd className={styles.cellValue}>{summary.total}</dd>
          <dd className={styles.cellNote}>
            {SERVICE_INVENTORY.schema} · {summary.environments.join(" · ") || "no environments declared"}
          </dd>
        </div>
        <div className={styles.cell}>
          <dt className={styles.cellLabel}>Release units</dt>
          <dd className={styles.cellValue}>
            {summary.releaseUnits}
            <span className={styles.muted}>/{summary.total}</span>
          </dd>
          <dd className={styles.cellNote}>{summary.outsideRelease} outside Bitbucket Pipelines</dd>
        </div>
        <div className={styles.cell}>
          <dt className={styles.cellLabel}>Observed</dt>
          <dd className={`${styles.cellValue} ${styles.rungEmpty}`}>—</dd>
          <dd className={styles.cellNote}>no runtime contract is bound</dd>
        </div>
        <div className={styles.cell}>
          <dt className={styles.cellLabel}>Attention</dt>
          <dd className={styles.cellValue}>{attention.length}</dd>
          <dd className={styles.cellNote}>
            {attention.filter((item) => item.severity === "blocking").length} blocking · none mergeable
          </dd>
        </div>
      </dl>

      <div className={styles.columns}>
        <div>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>What needs attention</h2>
            <span className={styles.count}>{attention.length} items</span>
          </div>
          <p className={styles.note}>
            Ordered by what stops a release. Each item names the file it was read from, so a reader can check it
            instead of trusting it.
          </p>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <caption>Conditions that block or complicate a platform release</caption>
              <colgroup>
                <col style={{ width: "8.5rem" }} />
                <col style={{ width: "20rem" }} />
                <col />
                <col style={{ width: "16.5rem" }} />
                <col style={{ width: "5.5rem" }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">State</th>
                  <th scope="col">Condition</th>
                  <th scope="col">What it means</th>
                  <th scope="col">Read from</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {attention.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className={`${styles.severity} ${SEVERITY_CLASS[item.severity]}`}>
                        <span className={styles.dot} aria-hidden />
                        {SEVERITY_LABEL[item.severity]}
                      </span>
                    </td>
                    <td>
                      {item.subject}
                      {item.workers?.length ? (
                        <span className={styles.workers}>
                          {item.workers.slice(0, 3).join(" · ")}
                          {item.workers.length > 3 ? ` +${item.workers.length - 3}` : ""}
                        </span>
                      ) : null}
                    </td>
                    <td className={styles.muted}>{item.detail}</td>
                    <td className={`${styles.mono} ${styles.muted}`}>{item.source}</td>
                    <td>
                      <Action
                        id={`reason-${item.id}`}
                        label="Open"
                        reason="No management API: this console cannot change service state."
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.sectionHead} style={{ marginTop: "1.5rem" }}>
            <h2 className={styles.sectionTitle}>Availability ladder</h2>
            <span className={styles.count}>declared → verified</span>
          </div>
          <p className={styles.note}>
            A service sits on the lowest rung it can prove. Being declared is not being up; it is up when an authorised
            runtime read says so, and no such read exists yet.
          </p>
          <ol className={styles.ladder}>
            {RUNGS.map((rung, index) => {
              const count = counts[rung.id];
              const empty = count === 0;
              return (
                <li
                  key={rung.id}
                  className={`${styles.rung} ${empty ? styles.rungUnprovable : styles.rungReached}`}
                  aria-label={`${rung.label}: ${empty ? "not reached" : `${count} services`}`}
                >
                  <p className={styles.rungIndex}>{String(index + 1).padStart(2, "0")}</p>
                  <p className={`${styles.rungLabel} ${empty ? styles.rungEmpty : ""}`}>{rung.label}</p>
                  <p className={`${styles.rungValue} ${empty ? styles.rungEmpty : ""}`}>{empty ? "—" : count}</p>
                  <p className={styles.rungNote}>{rung.note}</p>
                </li>
              );
            })}
          </ol>

          <div className={styles.sectionHead} style={{ marginTop: "1.5rem" }}>
            <h2 className={styles.sectionTitle}>Estate</h2>
            <span className={styles.count}>{rows.length} workers</span>
          </div>
          <p className={styles.note}>
            All {rows.length} workers run <span className={styles.mono}>cloudflare-worker</span> from{" "}
            <span className={styles.mono}>src/index.ts</span>, release through{" "}
            <span className={styles.mono}>bitbucket-pipelines</span> and report{" "}
            <span className={styles.mono}>unverified</span> runtime. Constant columns are stated once here; the table
            carries only what differs between workers.
          </p>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <caption>Every platform service with its runtime and release facts</caption>
              <thead>
                <tr>
                  <th scope="col">Worker</th>
                  <th scope="col">Environments</th>
                  <th scope="col">Bindings</th>
                  <th scope="col">Release</th>
                  <th scope="col">Compatibility</th>
                  <th scope="col">MCP registry</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((service) => (
                  <tr key={service.id}>
                    <td>
                      {service.worker}
                      <span className={`${styles.mono} ${styles.muted}`} style={{ display: "block" }}>
                        {service.config}
                      </span>
                    </td>
                    <td className={styles.muted}>{service.environmentLabel}</td>
                    <td className={styles.muted}>{service.bindingLabel}</td>
                    <td>
                      {service.releaseUnit ? (
                        <span>release unit</span>
                      ) : (
                        <span style={{ color: "var(--op-rose)" }}>outside pipeline</span>
                      )}
                    </td>
                    <td className={`${styles.mono} ${styles.muted}`}>{service.compatibilityDate ?? "—"}</td>
                    <td className={`${styles.mono} ${styles.muted}`}>{service.mcpRegistryState ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className={styles.aside}>
          <section className={styles.panel} aria-labelledby="contracts">
            <h2 id="contracts" className={styles.panelHead}>
              Contracts not built
            </h2>
            <div className={styles.panelBody}>
              {UNBUILT_CONTRACTS.map((contract) => (
                <div key={contract.path} className={styles.contract}>
                  <span className={styles.contractPath}>{contract.path}</span>
                  <span className={styles.contractState}>unbuilt</span>
                  <span className={styles.contractWhy}>{contract.why}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.panel} aria-labelledby="release">
            <h2 id="release" className={styles.panelHead}>
              Release path
            </h2>
            <div className={styles.panelBody}>
              <ul className={styles.factList}>
                <li>
                  <strong>Bitbucket Pipelines</strong> is the only release engine. GitHub mirrors source; it does not
                  deploy.
                </li>
                <li>
                  <strong>{summary.releaseUnits}</strong> of {summary.total} services are release units.
                </li>
                <li>
                  Production is promoted, never deployed per-commit; a release needs an explicit authorisation.
                </li>
                <li>
                  Generation source: <strong>scripts/services/build-service-inventory.mjs</strong>.
                </li>
              </ul>
            </div>
          </section>

        </aside>
      </div>

      <p className={styles.foot}>
        Regenerate the snapshot with{" "}
        <code className={styles.mono}>node scripts/services/build-service-inventory.mjs</code> after any wrangler or
        ownership change. The console reads the committed snapshot, so it cannot silently drift from the repository it
        describes.
      </p>
    </div>
  );
}
