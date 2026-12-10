# Change request template for update_app_using_prompt

Fill every bracket. Keep it specific: the Agent does best with named files, a clear goal and a
short list of what "done" means. Send it as `changeDescription`; put the user's own words, verbatim
and in quotation marks, in `userQuotes`.

```text
[Goal in one or two sentences, in the user's words where possible.]

Scope. You may create or edit only these paths:
- [path/or/dir/]
- [path/to/file.ts]
Leave every other file as it is. If the change needs a file outside this list, stop and say which
file and why instead of editing it.

Do not touch: .replit, replit.nix, replit.md, lockfiles, [each protectedPaths entry from
.claude/replit-codegen.json].

Project rules:
- [each changeRules entry from .claude/replit-codegen.json]
- Do not commit, push, pull, merge or change git remotes. Leave the changes in the working tree.
- Do not publish or deploy.
- Add no new dependency unless this request names it: [none | package@version and why].

Build on what exists: [existing components, packages or files to reuse].

Done when:
- [observable behaviour 1]
- [observable behaviour 2]
- Tests: [test files to add or update, and the command that runs them]

When you finish, reply with every file you created, changed or deleted, one path per line.
```

Before sending, check that:
- the scope is the smallest set of paths that can deliver the goal (about 20 files at most per run);
- nothing in the request asks for secrets, sign-in, user or tenant storage, or a new data store;
- the acceptance criteria can be checked from files and tests, not only from a rendered screen.
