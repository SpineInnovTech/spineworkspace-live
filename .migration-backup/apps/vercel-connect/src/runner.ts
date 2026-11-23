/**
 * Extraction runner for organization installations.
 *
 * Runs only inside the Vercel project that Vercel Connect connectors are
 * attached to: provider tokens are minted here from the project's OIDC identity
 * and live only in this process's memory. Spine authority stays in the
 * Cloudflare Gateway: it leases work, checks the binding version and lease on
 * every page, and admits records into Pipeline. The runner never stores,
 * logs or returns a provider token or record content.
 */
import {
  CONNECT_SERVICE_PATH,
  type ConnectJob,
  type ConnectRecord,
} from "@spineworkspace/contracts";
import {
  GitHubInstallationError,
  readGitHubInstallationPage,
  type GitHubInstallationEntity,
  type GitHubInstallationPage,
} from "@spineworkspace/connectors/github-installation";

export interface ProviderToken {
  readonly token: string;
  /** Installation the broker actually issued for; must equal the leased one. */
  readonly installationId?: string;
}

export interface RunnerDeps {
  readonly gateway: URL;
  /** Vercel OIDC token bound to the Gateway's connect audience. */
  readonly serviceToken: () => Promise<string>;
  readonly providerToken: (job: ConnectJob) => Promise<ProviderToken>;
  readonly forgetProviderToken: (job: ConnectJob) => void;
  readonly readPage?: (input: { token: string; entityType: GitHubInstallationEntity; cursor: string | null }) => Promise<GitHubInstallationPage>;
  readonly fetch?: typeof fetch;
  readonly now?: () => number;
  /** Stop starting new pages after this long; the lease lets the next run resume. */
  readonly budgetMs: number;
  readonly claimLimit?: number;
}

export type JobOutcome =
  | { installationRef: string; outcome: "completed" | "yielded" | "failed" | "abandoned"; code?: string; pages: number; records: number };

export interface RunSummary {
  readonly jobs: readonly JobOutcome[];
}

class GatewayRefusal extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

const CODE = /^[a-z0-9_]{1,80}$/;

export async function runConnectSweep(deps: RunnerDeps): Promise<RunSummary> {
  const now = deps.now ?? Date.now;
  const started = now();
  const fetchImpl = deps.fetch ?? fetch;
  const readPage = deps.readPage ?? ((input) => readGitHubInstallationPage({ ...input, fetch: fetchImpl }));

  async function gateway<T>(path: string, body: unknown): Promise<T> {
    let response: Response;
    try {
      response = await fetchImpl(new URL(`${CONNECT_SERVICE_PATH}${path}`, deps.gateway), {
        method: "POST",
        headers: { authorization: `Bearer ${await deps.serviceToken()}`, "content-type": "application/json" },
        body: JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      throw new GatewayRefusal(503, "gateway_unreachable");
    }
    const payload = (await response.json().catch(() => null)) as { error?: unknown } | null;
    if (!response.ok) {
      const code = typeof payload?.error === "string" && CODE.test(payload.error) ? payload.error : `gateway_http_${response.status}`;
      throw new GatewayRefusal(response.status, code);
    }
    return payload as T;
  }

  const finish = async (job: ConnectJob, outcome: "completed" | "yielded" | "failed", errorCode?: string) => {
    await gateway(`/jobs/${job.installationRef}/complete`, {
      leaseId: job.leaseId, version: job.version, outcome, ...(outcome === "failed" ? { errorCode } : {}),
    });
  };

  const { jobs } = await gateway<{ jobs: ConnectJob[] }>("/jobs/claim", { limit: deps.claimLimit ?? 2 });
  const results: JobOutcome[] = [];
  for (const job of jobs) {
    let pages = 0;
    let records = 0;
    const result = (outcome: JobOutcome["outcome"], code?: string): JobOutcome =>
      ({ installationRef: job.installationRef, outcome, ...(code ? { code } : {}), pages, records });
    try {
      if (job.providerKey !== "github") {
        await finish(job, "failed", "provider_not_supported");
        results.push(result("failed", "provider_not_supported"));
        continue;
      }
      let credential = await deps.providerToken(job);
      if (credential.installationId !== undefined && credential.installationId !== job.installationId) {
        // The broker answered for a different installation: never ingest it.
        deps.forgetProviderToken(job);
        await finish(job, "failed", "installation_mismatch");
        results.push(result("failed", "installation_mismatch"));
        continue;
      }
      let outcome: "completed" | "yielded" = "completed";
      sweep: for (const pending of job.pending) {
        let cursor = pending.cursor;
        for (;;) {
          if (now() - started > deps.budgetMs) {
            outcome = "yielded";
            break sweep;
          }
          let page: GitHubInstallationPage;
          try {
            page = await readPage({ token: credential.token, entityType: pending.entityType as GitHubInstallationEntity, cursor });
          } catch (error) {
            if (error instanceof GitHubInstallationError && error.code === "provider_unauthorized") {
              // One fresh token, then give up: a revoked installation must stop.
              deps.forgetProviderToken(job);
              credential = await deps.providerToken(job);
              page = await readPage({ token: credential.token, entityType: pending.entityType as GitHubInstallationEntity, cursor });
            } else {
              throw error;
            }
          }
          const intake: { leaseId: string; version: number; entityType: string; cursor: string | null; nextCursor: string | null;
            accountLogin?: string; records: ConnectRecord[] } = {
            leaseId: job.leaseId, version: job.version, entityType: pending.entityType, cursor,
            nextCursor: page.nextCursor, records: page.records,
            ...(page.accountLogin ? { accountLogin: page.accountLogin } : {}),
          };
          await gateway(`/jobs/${job.installationRef}/intake`, intake);
          pages += 1;
          records += page.records.length;
          if (!page.nextCursor) break;
          cursor = page.nextCursor;
        }
      }
      await finish(job, outcome);
      results.push(result(outcome));
    } catch (error) {
      if (error instanceof GatewayRefusal && error.status === 409) {
        // Authority changed (lease lost, version bumped, disabled): stop silently.
        results.push(result("abandoned", error.code));
        continue;
      }
      const code = error instanceof GitHubInstallationError ? error.code
        : error instanceof GatewayRefusal ? error.code
          : "runner_error";
      const yielded = error instanceof GitHubInstallationError && error.code === "provider_rate_limited";
      try {
        await finish(job, yielded ? "yielded" : "failed", yielded ? undefined : code);
        results.push(result(yielded ? "yielded" : "failed", code));
      } catch {
        results.push(result("abandoned", code));
      }
    }
  }
  return { jobs: results };
}
