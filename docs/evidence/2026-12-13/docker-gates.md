# Optional container checks

The service and browser-agent images now fail on missing build scripts, compilation errors, empty or invalid JavaScript and packaging failures. They start the compiled entry directly. The web image targets the actual web directory. The optional local runner derives the commands and ephemeral PostgreSQL image from the checked-in pipeline.

## Local evidence

- Node 22.24.0 and pnpm 10.4.1 ran `bash infra/docker/test-build.sh`. The output package executed. All five negative cases failed as expected, including the case with a stale entry and a successful command producing no output.
- The renderer produced all 27 required commands and 6 web commands in pipeline order. Bash parsed both generated scripts. A Git bundle fixture restored HEAD and origin/main in a fresh repository.
- No Docker daemon was available. The actual images, PostgreSQL checks, protected vault comparison, complete monorepo gates and production runtime still require independent verification.

## Release and rollback

Require the existing secured Bitbucket gates and a reviewed image smoke result before promoting a container. Retain the last verified image digest. If a rollout fails, restore that digest and verify health and application observations. Revert this commit to withdraw the build tooling. No deployment or database change was made.
