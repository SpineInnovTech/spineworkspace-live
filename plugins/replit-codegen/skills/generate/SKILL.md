---
name: generate
description: Use when the user wants Replit Agent to write or change code for this repository and the result must land in GitHub, such as "generate this with Replit", "have Replit build X", "send this to the Repl", "Replit codegen", or "use Replit to implement".
---

# Generate code with Replit Agent and land it as a pull request

Replit Agent writes the code. You scope the request, bring back only what the Agent changed, check
it, and open the pull request. Nothing travels from the Repl to a git remote: GitHub receives the
change through your branch and PR.

Files used below:
- `${CLAUDE_PLUGIN_ROOT}/scripts/replit-delta.mjs` lands the Agent's changes with a per-file 3-way merge
- `${CLAUDE_PLUGIN_ROOT}/scripts/audit-landing.mjs` checks the landing before you commit
- `${CLAUDE_PLUGIN_ROOT}/references/change-request.md` is the request template
- `${CLAUDE_PLUGIN_ROOT}/references/replit-tools.md` lists the Replit tools, costs and known behaviour

## Rules

- Send Agent work (`update_app_using_prompt`, `ask_question`) only to a Repl listed in the project's
  `.claude/replit-codegen.json`. The plugin's hook denies other Repls. Do not route around a denial
  with a remix or a new Repl unless the user asks for one.
- `update_app_using_prompt` spends Replit Agent usage. Confirm once before sending, unless the user's
  own message already asked you to send this change.
- Never call `publish_app` as part of code generation. Publishing is a separate request, and the
  project policy may forbid it.
- Never ask the Agent to commit, push, pull, merge or change git remotes.
- Land only paths inside the agreed scope. Report anything else the Agent touched; land it only if
  the user widens the scope.
- The Repl's Agent chat is visible to the user. Write requests the way the user would.

## Steps

1. **Preflight.**
   - Check that Replit tools are available (a tool named `mcp__*replit*__update_app_using_prompt`,
     any case). If not, tell the user to run
     `claude mcp add --transport http replit https://mcp.replit.com/server/mcp` and authenticate in
     `/mcp`, and stop.
   - Read `.claude/replit-codegen.json` for the Repl (`replId`, `name`), `baseRef`, `branchPrefix`,
     `protectedPaths` and `changeRules`. With no file, find the Repl with `search_apps`, confirm it
     with the user, and suggest adding the file.
   - Make sure `git status --porcelain` is empty, run `git fetch origin`, and create the branch from
     `baseRef`: the branch your session requires if it names one, otherwise `<branchPrefix><slug>`.
2. **Scope.** Write down the goal, the paths the Agent may create or edit (as few as the change
   needs), the acceptance criteria and the tests. If the ask is ambiguous, pick the most likely
   reading and say which one you chose. Keep one run to about 20 files; split bigger work into
   several runs.
3. **Baseline (costs nothing).** Make a work directory outside the repository with `mktemp -d`.
   For every scoped file that exists in the Repl, call `read_app_file` and write the text exactly as
   returned to `<work>/before/<path>`. Call `list_app_files` on each scoped directory and keep the
   listing. Then run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/replit-delta.mjs compare --snapshot <work>/before`.
   Differences are fine, because the merge keeps your branch's version of anything the Agent does
   not change. If the Repl is far behind, tell the user: the Agent will build on old code.
4. **Request.** Fill in the template with the scope, the config's `protectedPaths` and
   `changeRules`, the acceptance criteria and tests. Call `update_app_using_prompt` with the
   `replId`, the request as `changeDescription`, and the user's own words in `userQuotes`.
   - If the result says the Agent is still working, do not send another update. Wait (for example
     `sleep 60`), then check with `list_app_files` and `read_app_file` until the files settle.
   - If the Agent asks a question, show it to the user word for word and wait for the answer.
5. **Read back.** List the scoped directories again. Files in the new listing only are new; files in
   the old listing only were deleted. Read every scoped file, old and new, into `<work>/after/<path>`.
   If the Agent's summary names files outside the scope, read them into `<work>/outside/` and show
   them to the user instead of landing them.
6. **Land.** Run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/replit-delta.mjs apply --before <work>/before --after <work>/after`
   and add `--deleted a,b` for deleted paths. It prints JSON listing added, modified, merged, deleted,
   unchanged and conflicting files.
   - Exit 3: conflict markers (`<<<<<<< main` / `>>>>>>> replit`) are in the listed files. Resolve
     each by keeping main's intent and the Agent's change, or stop and show the user.
   - Exit 2: the input is wrong (for example a file read before but not after). Fix what the message
     says and run again. Use `--unchanged a,b` only for files you confirmed the Agent did not change.
7. **Audit.** Run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/audit-landing.mjs --scope <comma-separated scoped paths>`.
   Exit 1 means a blocking finding: an out-of-scope or protected path, a secret, or Replit Auth or
   Replit DB code. Remove or fix it (`git checkout -- <path>` to drop a file). Pass `--allow <path>`
   only after the user approves that file. Explain every warning in the PR.
8. **Review and test.** Read the whole `git diff`. Check it against the request and the repository's
   own rules (its CLAUDE.md and AGENTS.md). Run the repository's checks for the touched packages
   (type check, unit tests, lint) and keep the real results. Fix small problems yourself. For larger
   ones, send one focused follow-up request and repeat steps 3 to 7 for the affected files.
9. **Commit and open the PR.** Follow the repository's commit convention. Push the branch and open a
   draft pull request. Its body names the Repl, quotes the change request, lists the files landed and
   the merge result, gives the audit result and the checks you ran with their results, and says what
   is not verified. Do not publish.
10. **Report.** Give the PR link, what landed, what was left out, and that the Repl still holds the
    Agent's edits. Once the PR merges, the Repl should pull `main` again; that is the user's step in
    Replit, or a follow-up request.
