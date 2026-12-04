import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const workflow = parse(readFileSync(new URL("../.github/workflows/openclaw-triage.yml", import.meta.url), "utf8"));
const script = workflow.jobs.triage.steps[0].with.script;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const run = new AsyncFunction("github", "context", "core", "setTimeout", script);
const sha = "a".repeat(40);
const baseSha = "b".repeat(40);
const marker = "<!-- spine-pr-auto-approval -->";
const repository = { owner: "SpineInnovTech", repo: "spineworkspace-live" };
const repo = { full_name: "SpineInnovTech/spineworkspace-live" };
const initialPull = {
  number: 42, state: "open", draft: false, author_association: "OWNER",
  head: { sha, ref: "v0/ordinary-ui-change", repo },
  base: { sha: baseSha, ref: "dev", repo },
  mergeable: true, mergeable_state: "clean", changed_files: 1, labels: [],
};
const success = { id: 20, context: "ci/circleci: gate", state: "success" };
const botApproval = {
  id: 10, user: { login: "github-actions[bot]", type: "Bot" },
  commit_id: sha, state: "APPROVED", body: `${marker}\nApproved`,
};

async function evaluate(options = {}) {
  const calls = { approvals: [], dismissals: [], labels: [], removedLabels: [], reads: [], summary: [], gets: 0, waits: 0 };
  const pull = { ...structuredClone(initialPull), ...options.pull };
  const github = {
    rest: {
      pulls: {
        get: async () => {
          const index = calls.gets++;
          return { data: structuredClone(options.pulls?.[Math.min(index, options.pulls.length - 1)] ?? pull) };
        },
        listReviews: "reviews",
        listFiles: "files",
        createReview: async args => calls.approvals.push(args),
        dismissReview: async args => calls.dismissals.push(args),
      },
      repos: {
        listPullRequestsAssociatedWithCommit: "associated",
        listCommitStatusesForRef: "statuses",
      },
      issues: {
        addLabels: async args => calls.labels.push(args),
        removeLabel: async args => calls.removedLabels.push(args),
      },
    },
    paginate: async (method, args) => {
      calls.reads.push({ method, ...args });
      return structuredClone({
        reviews: options.reviews ?? [],
        files: options.files ?? [{ filename: "apps/web/components/ui/button.tsx", status: "modified" }],
        statuses: options.statuses ?? [success],
        associated: options.associated ?? [pull],
      }[method]);
    },
  };
  const summary = {
    addHeading: () => summary,
    addList: entries => { calls.summary.push(...entries); return summary; },
    write: async () => {},
  };
  const context = {
    repo: repository,
    eventName: options.eventName ?? "pull_request_target",
    payload: options.payload ?? { pull_request: { number: 42 } },
  };
  await run(github, context, { summary }, callback => { calls.waits++; callback(); });
  return calls;
}

function held(calls, reason) {
  assert.equal(calls.approvals.length, 0);
  assert.match(calls.summary.join("\n"), reason);
}

test("trusted CI-green PRs receive a real review bound to the exact head commit", async () => {
  const calls = await evaluate();
  assert.equal(calls.approvals.length, 1);
  assert.equal(calls.approvals[0].event, "APPROVE");
  assert.equal(calls.approvals[0].commit_id, sha);
  assert.equal(calls.approvals[0].pull_number, 42);
  assert.match(calls.approvals[0].body, /not an AI security\/architecture review/);
  assert.deepEqual(calls.labels[0].labels, ["triage-L1", "ui"]);
  assert.equal(calls.reads.find(call => call.method === "statuses").ref, sha);
  assert.ok(calls.reads.every(call => call.per_page === 100));
});

for (const [head, base] of [["feat/cards", "dev"], ["dev", "staging"], ["staging", "main"]]) {
  test(`allows the ${head} → ${base} promotion lane`, async () => {
    const calls = await evaluate({ pull: {
      head: { ...initialPull.head, ref: head }, base: { ...initialPull.base, ref: base },
    } });
    assert.equal(calls.approvals.length, 1);
  });
}

for (const [head, base] of [["feat/cards", "main"], ["feat/cards", "staging"], ["dev", "main"], ["main", "dev"], ["staging", "dev"], ["archive/old", "dev"], ["continuity/sessions", "dev"], ["feat/cards", "release"]]) {
  test(`does not approve the invalid ${head} → ${base} lane`, async () => {
    held(await evaluate({ pull: {
      head: { ...initialPull.head, ref: head }, base: { ...initialPull.base, ref: base },
    } }), /cannot skip a lane/);
  });
}

for (const [name, pull, reason] of [
  ["draft", { draft: true }, /ready-for-review/],
  ["closed", { state: "closed" }, /ready-for-review/],
  ["fork", { head: { ...initialPull.head, repo: { full_name: "outside/fork" } } }, /same-repository/],
  ["deleted head", { head: { ...initialPull.head, repo: null } }, /same-repository/],
  ["different base repository", { base: { ...initialPull.base, repo: { full_name: "outside/fork" } } }, /same-repository/],
  ["untrusted author", { author_association: "CONTRIBUTOR" }, /trusted/],
  ["conflicts", { mergeable: false }, /mergeability/],
  ["behind base", { mergeable_state: "behind" }, /update the branch/],
]) {
  test(`holds ${name} PRs without approving`, async () => held(await evaluate({ pull }), reason));
}

test("retries unknown mergeability only twice and fails closed", async () => {
  const calls = await evaluate({ pull: { mergeable: null } });
  held(calls, /mergeability/);
  assert.equal(calls.gets, 3);
  assert.equal(calls.waits, 2);
});

test("allows GitHub to finish computing mergeability on a newly opened PR", async () => {
  const calls = await evaluate({ pulls: [{ ...initialPull, mergeable: null }, initialPull] });
  assert.equal(calls.approvals.length, 1);
  assert.equal(calls.waits, 1);
});

for (const filename of [
  ".github/workflows/openclaw-triage.yml", ".github/CODEOWNERS", ".github/REPO_GUARDIAN.md",
  ".circleci/config.yml", ".githooks/commit-msg", "AGENTS.md", "apps/web/AGENTS.md",
  "docs/canon/README.md", "docs/canonical/00-rules.md", "docs/operations/release.md",
  "services/gateway/src/index.ts", "services/tenants/src/index.ts", "services/hermes/src/index.ts",
  "services/mcp-connector/src/index.ts", "services/govern/src/index.ts", "packages/lib/src/crypto.ts",
  "apps/web/app/api/auth/session/route.ts", "apps/web/lib/neon-auth.ts", "apps/web/lib/tenant-id.ts",
  "apps/web/lib/permissions.ts", "apps/web/lib/payments.ts", "supabase/migrations/010.sql",
  "sql-migrations/010.sql", "packages/core/schema.sql", "infra/main.tf",
  "scripts/release/publish.mjs", "scripts/circleci/deploy.mjs", "scripts/branch-guard.sh",
  "scripts/pr-auto-approval.test.mjs", "scripts/validate/check-deployment-policy.mjs",
  "package.json", "apps/web/package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml",
  "apps/web/wrangler.toml", "apps/web/next.config.mjs", "vercel.json", ".env.production", ".npmrc",
]) {
  test(`requires human review for ${filename}, even alongside docs`, async () => {
    const calls = await evaluate({ pull: { changed_files: 2 }, files: [
      { filename: "README.md", status: "modified" }, { filename, status: "modified" },
    ] });
    held(calls, /manual approval from @NirmalPrinceJ/);
    assert.deepEqual(calls.labels[0].labels, ["triage-L3", "critical"]);
  });
}

for (const filename of [
  "packages/capability/src/resolver.ts", "services/pipeline/src/index.ts",
  "services/spine/src/index.ts", "apps/web/lib/connect/runtime.ts",
  "apps/web/lib/capability/actor.ts", "scripts/validate/check-runtime-boundaries.sh",
  "scripts/validate/check-web-authority.sh", "apps/web/app/api/new-service/route.ts",
  "services/new-service/src/index.ts", "packages/new-package/src/index.ts",
  "apps/web/components/new-feature.tsx", "docs/new-policy.md",
  "packages/ui/src/components/auth-button.tsx",
]) {
  test(`unknown or authority path remains manual: ${filename}`, async () => {
    const calls = await evaluate({ files: [{ filename, status: "modified" }], reviews: [botApproval] });
    held(calls, /manual approval from @NirmalPrinceJ/);
    assert.deepEqual(calls.labels[0].labels, ["triage-L3", "critical"]);
    assert.deepEqual(calls.dismissals.map(call => call.review_id), [botApproval.id]);
  });
}

test("renaming an unclassified runtime into an eligible UI path remains manual", async () => {
  held(await evaluate({ files: [{ filename: "apps/web/components/ui/button.tsx",
    previous_filename: "services/spine/src/index.ts", status: "renamed" }] }), /manual approval/);
});

for (const filename of ["README.md", "docs/help/navigation.md", "apps/web/components/ui/button.tsx",
  "apps/marketing/components/ui/card.tsx", "packages/ui/src/components/badge.tsx",
  "packages/design-system/src/components/ui/input.tsx"]) {
  test(`explicit presentation or help surface remains eligible: ${filename}`, async () => {
    assert.equal((await evaluate({ files: [{ filename, status: "modified" }] })).approvals.length, 1);
  });
}

test("classifies documentation only when every changed path is documentation", async () => {
  const docs = await evaluate({ files: [{ filename: "docs/help/navigation.md", status: "modified" }] });
  assert.deepEqual(docs.labels[0].labels, ["triage-L0", "docs"]);
  const mixed = await evaluate({ pull: { changed_files: 2 }, files: [
    { filename: "README.md", status: "modified" }, { filename: "packages/ui/src/components/chart.tsx", status: "modified" },
  ] });
  assert.deepEqual(mixed.labels[0].labels, ["triage-L2", "core"]);
  assert.equal(mixed.approvals.length, 1);
});

test("renaming or deleting a sensitive file cannot downgrade its triage", async () => {
  for (const files of [
    [{ filename: "docs/help/old.md", previous_filename: ".github/REPO_GUARDIAN.md", status: "renamed" }],
    [{ filename: "services/gateway/src/index.ts", status: "removed" }],
  ]) held(await evaluate({ files }), /manual approval/);
});

test("requires the complete paginated changed-file inventory", async () => {
  for (const options of [
    { pull: { changed_files: 2 } },
    { pull: { changed_files: 0 }, files: [] },
    { pull: { changed_files: undefined } },
    { files: [{ filename: "README.md", status: "renamed" }] },
    { files: [{ status: "modified" }] },
  ]) held(await evaluate(options), /complete changed-file inventory/);
});

test("replaces outdated triage labels", async () => {
  const calls = await evaluate({ pull: { labels: [{ name: "triage-L0" }, { name: "help wanted" }] } });
  assert.deepEqual(calls.removedLabels.map(call => call.name), ["triage-L0"]);
});

for (const state of ["pending", "failure", "error"]) {
  test(`does not approve a ${state} canonical gate`, async () => {
    held(await evaluate({ statuses: [{ ...success, state }] }), /Waiting for ci\/circleci: gate/);
  });
}

test("absent gates, unrelated successful jobs and old successes cannot substitute for the latest gate", async () => {
  for (const statuses of [[], [{ ...success, context: "ci/circleci: vercel-dev-validate" }],
    [success, { ...success, id: 21, state: "failure" }],
  ]) held(await evaluate({ statuses }), /Waiting for ci\/circleci: gate/);
  assert.equal((await evaluate({ statuses: [{ ...success, id: 1, state: "failure" }, success] })).approvals.length, 1);
});

test("does not override an unresolved change request, including after a comment", async () => {
  const review = { id: 1, user: { login: "reviewer" }, state: "CHANGES_REQUESTED" };
  held(await evaluate({ reviews: [review, { ...review, id: 2, state: "COMMENTED" }] }), /outstanding request for changes/);
  for (const state of ["APPROVED", "DISMISSED"]) {
    assert.equal((await evaluate({ reviews: [review, { ...review, id: 2, state }] })).approvals.length, 1);
  }
});

test("repeated evaluations do not post duplicate approvals", async () => {
  const calls = await evaluate({ reviews: [botApproval] });
  held(calls, /already has an automatic approval/);
  assert.equal(calls.dismissals.length, 0);
});

test("dismisses only this workflow's stale approval before evaluating the new head", async () => {
  const calls = await evaluate({ statuses: [], reviews: [
    { ...botApproval, commit_id: "c".repeat(40) },
    { ...botApproval, id: 11, user: { login: "reviewer", type: "User" } },
    { ...botApproval, id: 12, body: "A different bot workflow's review" },
  ] });
  held(calls, /Waiting for/);
  assert.deepEqual(calls.dismissals.map(call => call.review_id), [10]);
});

test("withdraws its approval when the PR becomes a draft, sensitive or CI-red", async () => {
  for (const options of [
    { pull: { draft: true } },
    { files: [{ filename: ".github/CODEOWNERS", status: "modified" }] },
    { statuses: [{ ...success, state: "failure" }] },
  ]) {
    const calls = await evaluate({ ...options, reviews: [botApproval] });
    assert.equal(calls.approvals.length, 0);
    assert.deepEqual(calls.dismissals.map(call => call.review_id), [10]);
  }
});

test("rechecks the head, base, draft, state, inventory and repository before writing approval", async () => {
  for (const change of [
    { head: { ...initialPull.head, sha: "c".repeat(40) } },
    { base: { ...initialPull.base, sha: "c".repeat(40) } },
    { base: { ...initialPull.base, ref: "main" } },
    { head: { ...initialPull.head, ref: "main" } },
    { draft: true }, { state: "closed" }, { mergeable: false }, { changed_files: 2 },
    { head: { ...initialPull.head, repo: null } },
  ]) held(await evaluate({ pulls: [initialPull, { ...initialPull, ...change }] }), /changed during evaluation/);
});

test("a completed CircleCI gate re-evaluates only open PRs at that exact SHA", async () => {
  const calls = await evaluate({ eventName: "status", payload: { context: success.context, sha }, associated: [
    initialPull, { ...initialPull, number: 43, state: "closed" },
    { ...initialPull, number: 44, head: { ...initialPull.head, sha: "c".repeat(40) } },
  ] });
  assert.deepEqual(calls.approvals.map(call => call.pull_number), [42]);
  assert.equal(calls.reads.find(call => call.method === "associated").commit_sha, sha);
});

test("ignores stale and unrelated status events", async () => {
  const unrelated = await evaluate({ eventName: "status", payload: { context: "unrelated", sha } });
  assert.equal(unrelated.reads.length, 0);
  assert.equal(unrelated.approvals.length, 0);
  const stale = await evaluate({ eventName: "status", payload: { context: success.context, sha },
    associated: [initialPull], pull: { head: { ...initialPull.head, sha: "c".repeat(40) } },
  });
  held(stale, /old commit/);
});

test("manual re-evaluation uses the same policy and validates the PR number", async () => {
  const calls = await evaluate({ eventName: "workflow_dispatch", payload: { inputs: { pull_request_number: "42" } } });
  assert.equal(calls.approvals.length, 1);
  for (const number of ["", "bad", "-1", "1.5"]) {
    await assert.rejects(evaluate({ eventName: "workflow_dispatch", payload: { inputs: { pull_request_number: number } } }), /positive PR number/);
  }
  await assert.rejects(evaluate({ eventName: "pull_request" }), /Unsupported approval event/);
});

test("the write-token workflow never checks out or executes PR code, merges, deploys, or changes branch rules", () => {
  assert.deepEqual(Object.keys(workflow.on), ["pull_request_target", "status", "workflow_dispatch"]);
  assert.deepEqual(workflow.on.pull_request_target.branches, ["dev", "staging", "main"]);
  for (const event of ["synchronize", "ready_for_review", "converted_to_draft", "edited"]) {
    assert.ok(workflow.on.pull_request_target.types.includes(event));
  }
  assert.match(workflow.jobs.triage.if, /github\.event\.context == 'ci\/circleci: gate'/);
  assert.match(workflow.jobs.triage.if, /github\.event\.repository\.default_branch/);
  assert.deepEqual(workflow.jobs.triage.permissions, { contents: "read", statuses: "read", "pull-requests": "write" });
  assert.equal(workflow.jobs.triage.steps.length, 1);
  assert.equal(workflow.jobs.triage.steps[0].uses, "actions/github-script@v7");
  assert.equal(workflow.concurrency["cancel-in-progress"], false);
  assert.doesNotMatch(script, /\$\{\{[\s\S]*?\}\}|require\(|exec\(|eval\(|\.merge\(|updateBranchProtection|enablePullRequestAutoMerge/);
  const circleci = parse(readFileSync(new URL("../.circleci/config.yml", import.meta.url), "utf8"));
  assert.ok(circleci.jobs.gate.steps.some(step => step.run?.command?.includes("scripts/pr-auto-approval.test.mjs")));
});
