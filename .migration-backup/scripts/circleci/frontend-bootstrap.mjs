import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { experimental_readRawConfig } from "wrangler";

// First publication is an explicit TEST-only operation. An API outage or an
// existing Worker with no active version is never treated as an absent Worker.
export function frontendBootstrap({
  root,
  target,
  worker,
  source,
  account,
  token,
  fetchImpl,
  readConfig,
}) {
  if (!["web", "marketing"].includes(target) || worker !== `spineworkspace-${target}-test`)
    throw new Error("Bootstrap supports only named TEST frontend Workers");
  const config = (
    readConfig ||
    (() =>
      experimental_readRawConfig({
        config: resolve(root, `apps/${target}/wrangler.jsonc`),
      }).rawConfig)
  )();
  const lane = config?.env?.test;
  if (
    lane?.name !== worker ||
    lane.workers_dev !== false ||
    lane.preview_urls !== false ||
    (lane.account_id || config.account_id || account) !== account
  )
    throw new Error("Bootstrap requires the owned TEST Worker and disabled public preview routes");
  const hosts = lane.routes?.map((route) => {
    if (
      route.custom_domain !== true ||
      !/^[a-z0-9-]+\.test\.spineworkspace\.com$/.test(route.pattern)
    )
      throw new Error("Bootstrap requires explicit TEST custom domains");
    return route.pattern;
  });
  if (!hosts?.length || new Set(hosts).size !== hosts.length)
    throw new Error("Bootstrap requires a unique, nonempty TEST hostname inventory");
  const marker = `spine-test-bootstrap:${randomUUID()}:${source}`;
  const base = `https://api.cloudflare.com/client/v4/accounts/${account}/workers`;
  const script = `${base}/scripts/${worker}`;
  async function request(url, method = "GET") {
    const response = await fetchImpl(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    let body;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    return { response, body };
  }
  async function successful(url) {
    const { response, body } = await request(url);
    if (!response.ok || body?.success !== true)
      throw new Error(`Cannot establish TEST bootstrap ownership (HTTP ${response.status})`);
    return body;
  }
  async function isAbsent() {
    const { response, body } = await request(`${script}/settings`);
    if (
      response.status === 404 &&
      body?.success === false &&
      body.errors?.length === 1 &&
      body.errors[0].code === 10007
    )
      return true;
    if (response.ok && body?.success === true) return false;
    throw new Error(`Cannot establish TEST Worker absence (HTTP ${response.status})`);
  }
  async function domains(query) {
    // A bounded query by exact hostname or service is sufficient here, but
    // truncated pagination must fail closed rather than miss foreign ownership.
    const data = await successful(`${base}/domains?${query}&per_page=100`);
    if (
      !Array.isArray(data.result) ||
      data.result.length >= 100 ||
      (data.result_info?.total_pages ?? 1) > 1 ||
      (data.result_info?.total_count ?? data.result.length) !== data.result.length
    )
      throw new Error("Incomplete TEST domain ownership inventory");
    return data.result;
  }
  async function assertAbsent() {
    if (!(await isAbsent())) throw new Error("TEST bootstrap refuses an existing Worker");
    for (const host of hosts) {
      if ((await domains(`hostname=${encodeURIComponent(host)}`)).length)
        throw new Error(`TEST bootstrap hostname already belongs to a Worker: ${host}`);
    }
    if (!(await isAbsent())) throw new Error("TEST Worker appeared during bootstrap preflight");
  }
  async function assertOwned(version) {
    const data = await successful(`${script}/versions?per_page=100`);
    const versions = data.result?.items;
    if (
      !Array.isArray(versions) ||
      versions.length !== 1 ||
      versions[0].id !== version ||
      versions[0].number !== 1
    )
      throw new Error("TEST bootstrap cannot own a Worker with other versions");
    const detail = (await successful(`${script}/versions/${version}`)).result;
    if (
      detail?.id !== version ||
      detail.number !== 1 ||
      detail.annotations?.["workers/message"] !== marker
    )
      throw new Error("TEST bootstrap version marker does not match this publication");
    const attached = await domains(`service=${encodeURIComponent(worker)}`);
    if (attached.some((domain) => domain.service !== worker || !hosts.includes(domain.hostname)))
      throw new Error("TEST bootstrap Worker has unowned custom domains");
    return { version, hosts: attached.map((domain) => domain.hostname) };
  }
  async function cleanup(currentVersion) {
    if (await isAbsent()) return "bootstrap_not_created";
    const version = await currentVersion();
    await assertOwned(version);
    // Refuse destructive cleanup if another deployment became active after the
    // inventory check. No force flag: Cloudflare still protects bound Workers.
    if ((await currentVersion()) !== version) throw new Error("TEST Worker changed before cleanup");
    const { response, body } = await request(script, "DELETE");
    if (!response.ok || (body && body.success !== true))
      throw new Error(`TEST bootstrap cleanup failed (HTTP ${response.status})`);
    if (!(await isAbsent())) throw new Error("TEST bootstrap Worker still exists after cleanup");
    if ((await domains(`service=${encodeURIComponent(worker)}`)).length)
      throw new Error("TEST bootstrap custom domains remain after cleanup");
    return "bootstrap_removed";
  }
  return { marker, hosts, assertAbsent, assertOwned, cleanup };
}
