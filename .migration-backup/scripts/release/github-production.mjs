#!/usr/bin/env node
// GitHub's transport for the shared production executor. No Worker mutations.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function validateGitHubRelease(env, sha) {
  if (env.GITHUB_ACTIONS !== "true" || env.GITHUB_EVENT_NAME !== "workflow_dispatch")
    throw new Error("Production requires a manual GitHub Actions dispatch");
  if (env.GITHUB_REPOSITORY !== "SpineInnovTech/spineworkspace-live" || env.GITHUB_REF !== "refs/heads/main")
    throw new Error("Production requires the canonical repository's main branch");
  if (!/^[a-f0-9]{40}$/.test(sha || "") || env.GITHUB_SHA !== sha || env.RELEASE_EXPECTED_SHA !== sha)
    throw new Error("Reviewed candidate, workflow and checkout SHA must match");
  if (env.CONFIRM_PRODUCTION !== "true" || !env.RELEASE_CANDIDATE_EVIDENCE?.trim())
    throw new Error("Production requires explicit confirmation and candidate evidence");
  if (!/^\d+$/.test(env.GITHUB_RUN_ID || "") || !/^\d+$/.test(env.GITHUB_RUN_ATTEMPT || ""))
    throw new Error("Missing GitHub run identity");
  return `https://github.com/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`;
}

export async function githubMarker(command, argument, { env = process.env, request = fetch } = {}) {
  const logUrl = validateGitHubRelease(env, env.GITHUB_SHA);
  if (!env.GITHUB_TOKEN) throw new Error("GitHub deployment marker requires GITHUB_TOKEN");
  const markerFile = `${env.CIRCLE_RELEASE_REPORT_DIR || "/tmp/spine-production-release"}/github-deployment.json`;
  let endpoint = "deployments";
  let body;
  if (command === "plan") {
    if (argument !== env.GITHUB_SHA) throw new Error("Marker SHA differs from reviewed candidate");
    body = {
      ref: argument, environment: "production", auto_merge: false, required_contexts: [],
      production_environment: true, transient_environment: false,
      description: "Validated SpineWorkspace production batch",
      payload: { runUrl: logUrl, candidateEvidence: env.RELEASE_CANDIDATE_EVIDENCE, services: env.RELEASE_SERVICES },
    };
  } else if (command === "update") {
    const marker = JSON.parse(readFileSync(markerFile, "utf8"));
    if (!Number.isSafeInteger(marker.id) || marker.id <= 0 || marker.sha !== env.GITHUB_SHA)
      throw new Error("Invalid deployment marker identity");
    const state = { RUNNING: "in_progress", SUCCESS: "success", FAILED: "failure" }[argument];
    if (!state) throw new Error("Unsupported deployment marker state");
    endpoint += `/${marker.id}/statuses`;
    body = { state, log_url: logUrl, environment_url: "https://spineworkspace.com", auto_inactive: false };
  } else throw new Error("Unsupported GitHub marker command");
  const response = await request(`https://api.github.com/repos/${env.GITHUB_REPOSITORY}/${endpoint}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "Content-Type": "application/json", "X-GitHub-Api-Version": "2022-11-28" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`GitHub deployment marker failed: HTTP ${response.status}`);
  if (command === "plan") {
    const marker = await response.json();
    if (!Number.isSafeInteger(marker.id) || marker.id <= 0 || marker.sha !== env.GITHUB_SHA)
      throw new Error("GitHub returned an unexpected deployment marker");
    writeFileSync(markerFile, JSON.stringify({ id: marker.id, sha: marker.sha, runUrl: logUrl }) + "\n");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, argument] = process.argv.slice(2);
  if (command === "guard") validateGitHubRelease(process.env, argument);
  else await githubMarker(command, argument);
}
