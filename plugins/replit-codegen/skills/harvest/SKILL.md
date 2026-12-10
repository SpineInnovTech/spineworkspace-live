---
name: harvest
description: Use when code exists only in a Repl and should reach this GitHub repository, such as unpushed Replit Agent commits, uncommitted edits in a Repl, or a Repl that pushes to another remote. Triggers include "save the Replit changes", "get the code out of the Repl", "harvest the Repl", and "sync the Repl to GitHub".
---

# Harvest work from a Repl into a pull request

Bring chosen files from a Repl into a branch with a 3-way merge against the commit the Repl started
from, so newer work on `main` is kept and only the Repl's own edits arrive. Harvest one feature or
asset type per pull request; never copy a whole workspace.

Files used below:
- `${CLAUDE_PLUGIN_ROOT}/scripts/replit-delta.mjs`
- `${CLAUDE_PLUGIN_ROOT}/scripts/audit-landing.mjs`
- `${CLAUDE_PLUGIN_ROOT}/references/replit-tools.md`

## Rules

- Reading a Repl (`search_apps`, `list_app_files`, `read_app_file`) works on any Repl you can edit.
  Agent calls (`ask_question`, `update_app_using_prompt`) work only on Repls in
  `.claude/replit-codegen.json`; for any other Repl, work from file reads and the user's list.
- Do not change the Repl's git remotes, push from it, or ask its Agent to.
- Do not harvest secrets, `.env` files, `.replit`, `replit.nix`, `replit.md`, lockfiles or build
  output unless the user asks for that file by name.

## Steps

1. **Preflight.** Same as the generate skill: Replit tools available, clean checkout,
   `git fetch origin`, branch from the config's `baseRef` (or the branch your session requires).
2. **Pick the Repl and the paths.** Find the Repl with `search_apps`. Work out which paths hold the
   work to keep:
   - For a configured Repl, ask its Agent with `ask_question` to run `git status --short` and
     `git log --oneline -10` and paste the output.
   - Otherwise use the user's list, project notes, or `list_app_files` plus `compare` (step 4).
   Confirm the path list with the user if it is longer than a handful of files or touches shared code.
3. **Find the base commit.** The base is the GitHub commit the Repl's files came from, usually its
   last pull of `main`. Check it exists locally with `git cat-file -e <sha>^{commit}` after
   `git fetch`. If the Repl's commit is not on GitHub (for example a commit that only reached
   another remote), use its nearest ancestor that is, and say so.
   With no known base, you can use `--base-ref origin/main`, but then the Repl's version of each file
   wins wholesale: review every hunk and drop any that only revert newer work on `main`.
4. **Snapshot.** Read each chosen path with `read_app_file` and write the text exactly as returned to
   `<work>/after/<path>` (`<work>` from `mktemp -d`, outside the repository). To see how far the Repl
   is from your branch, run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/replit-delta.mjs compare --snapshot <work>/after --ref <base>`.
5. **Land.** Run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/replit-delta.mjs apply --after <work>/after --base-ref <base>`
   and add `--deleted a,b` only for deletions the user confirmed. Exit 3 means conflict markers to
   resolve; exit 2 means fix the input as the message says.
6. **Audit, review and test.** Run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/audit-landing.mjs --scope <the chosen paths>`, read the whole
   diff, and run the repository's checks for the touched packages.
7. **Commit and open the PR.** Follow the repository's commit convention. The draft PR names the
   source Repl, the base commit, each harvested path, the audit result and the checks with results.
8. **Report** the PR link, what was harvested, what was left in the Repl, and whether the Repl can now
   be retired or should pull `main` once the PR merges.
