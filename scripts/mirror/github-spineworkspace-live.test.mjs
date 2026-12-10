import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const SCRIPT_SOURCE = resolve("scripts/mirror/github-spineworkspace-live.sh");

function git(cwd, args) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Test",
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "Test",
      GIT_COMMITTER_EMAIL: "test@example.com",
    },
  }).trim();
}

function setupRepos() {
  const root = mkdtempSync(join(tmpdir(), "spine-bb-gh-sync-test-"));
  const originBare = join(root, "bitbucket.git");
  const targetBare = join(root, "github.git");
  const work = join(root, "work");

  git(root, ["init", "--bare", originBare]);
  git(root, ["init", "--bare", targetBare]);
  git(root, ["clone", originBare, work]);
  git(work, ["checkout", "-b", "main"]);

  mkdirSync(join(work, "scripts", "mirror"), { recursive: true });
  copyFileSync(SCRIPT_SOURCE, join(work, "scripts", "mirror", "github-spineworkspace-live.sh"));

  writeFileSync(join(work, "README.md"), "initial\n");
  git(work, ["add", "."]);
  git(work, ["commit", "-m", "initial commit"]);
  git(work, ["push", "-u", "origin", "main"]);

  return {
    root,
    originBare,
    targetBare,
    work,
    scriptPath: join(work, "scripts", "mirror", "github-spineworkspace-live.sh"),
  };
}

test("syncs current branch and tags to target bare repo", () => {
  const { root, targetBare, work, scriptPath } = setupRepos();
  try {
    execFileSync("bash", [scriptPath], {
      cwd: work,
      env: {
        ...process.env,
        GH_TOKEN: "test-placeholder",
        MIRROR_URL: targetBare,
        BITBUCKET_BRANCH: "main",
      },
      encoding: "utf8",
    });

    const workSha = git(work, ["rev-parse", "HEAD"]);
    const targetSha = git(targetBare, ["rev-parse", "refs/heads/main"]);
    assert.equal(targetSha, workSha);

    git(work, ["tag", "v1.0.0"]);
    execFileSync("bash", [scriptPath], {
      cwd: work,
      env: {
        ...process.env,
        GH_TOKEN: "test-placeholder",
        MIRROR_URL: targetBare,
        BITBUCKET_TAG: "v1.0.0",
      },
      encoding: "utf8",
    });

    const targetTagSha = git(targetBare, ["rev-parse", "refs/tags/v1.0.0"]);
    assert.equal(targetTagSha, workSha);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("fails closed on non-fast-forward target branch", () => {
  const { root, targetBare, work, scriptPath } = setupRepos();
  try {
    // Push an unrelated commit directly to target main
    const other = join(root, "other");
    git(root, ["clone", targetBare, other]);
    git(other, ["checkout", "-b", "main"]);
    writeFileSync(join(other, "diverged.txt"), "github-only\n");
    git(other, ["add", "."]);
    git(other, ["commit", "-m", "diverged commit"]);
    git(other, ["push", "-u", "origin", "main"]);

    assert.throws(
      () =>
        execFileSync("bash", [scriptPath], {
          cwd: work,
          env: {
            ...process.env,
            GH_TOKEN: "test-placeholder",
            MIRROR_URL: targetBare,
            BITBUCKET_BRANCH: "main",
          },
          stdio: "pipe",
        }),
      /non-fast-forward|rejected/i
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("--all syncs all branches and tags while preserving target-only branches", () => {
  const { root, targetBare, work, scriptPath } = setupRepos();
  try {
    // Create a target-only branch on GitHub mirror (e.g. continuity/sessions)
    const ghOnly = join(root, "gh-only");
    git(root, ["clone", targetBare, ghOnly]);
    git(ghOnly, ["checkout", "-b", "continuity/sessions"]);
    writeFileSync(join(ghOnly, "LATEST.md"), "session\n");
    git(ghOnly, ["add", "."]);
    git(ghOnly, ["commit", "-m", "session state"]);
    git(ghOnly, ["push", "-u", "origin", "continuity/sessions"]);

    // Create a second branch and a tag on Bitbucket origin
    git(work, ["checkout", "-b", "feat/sync-test"]);
    writeFileSync(join(work, "feat.txt"), "feature\n");
    git(work, ["add", "."]);
    git(work, ["commit", "-m", "feature commit"]);
    git(work, ["push", "-u", "origin", "feat/sync-test"]);
    git(work, ["tag", "v2.0.0"]);
    git(work, ["push", "origin", "v2.0.0"]);

    execFileSync("bash", [scriptPath, "--all"], {
      cwd: work,
      env: {
        ...process.env,
        GH_TOKEN: "test-placeholder",
        MIRROR_URL: targetBare,
      },
      encoding: "utf8",
    });

    assert.equal(
      git(targetBare, ["rev-parse", "refs/heads/main"]),
      git(work, ["rev-parse", "origin/main"])
    );
    assert.equal(
      git(targetBare, ["rev-parse", "refs/heads/feat/sync-test"]),
      git(work, ["rev-parse", "origin/feat/sync-test"])
    );
    assert.equal(
      git(targetBare, ["rev-parse", "refs/tags/v2.0.0"]),
      git(work, ["rev-parse", "refs/tags/v2.0.0"])
    );
    // Target-only branch must remain untouched
    assert.ok(git(targetBare, ["rev-parse", "refs/heads/continuity/sessions"]));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("--dry-run does not mutate target and missing GH_TOKEN fails closed", () => {
  const { root, targetBare, work, scriptPath } = setupRepos();
  try {
    execFileSync("bash", [scriptPath, "--dry-run"], {
      cwd: work,
      env: {
        ...process.env,
        GH_TOKEN: "test-placeholder",
        MIRROR_URL: targetBare,
        BITBUCKET_BRANCH: "main",
      },
      encoding: "utf8",
    });

    const refs = git(targetBare, ["for-each-ref"]);
    assert.equal(refs, "");

    const envWithoutToken = { ...process.env, MIRROR_URL: targetBare, BITBUCKET_BRANCH: "main" };
    delete envWithoutToken.GH_TOKEN;
    assert.throws(
      () =>
        execFileSync("bash", [scriptPath], {
          cwd: work,
          env: envWithoutToken,
          stdio: "pipe",
        }),
      /GH_TOKEN is required/
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
