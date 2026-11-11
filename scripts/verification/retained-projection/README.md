# Retained projection without frontend source

Run with Node 22 and the installed lockfile dependencies:

```sh
node scripts/verification/retained-projection/run.mjs /absolute/output/directory
```

The runner creates a disposable source snapshot containing retained `services`, `packages` and `config`, with **no `apps` directory**. It builds Gateway's actual entrypoint and a fixture that invokes the actual projection dispatcher. Workspace imports resolve exclusively inside the snapshot, including source equivalents for emitted package exports. Installed third-party dependencies are reused; there is no installation or source mutation.

Each esbuild dependency graph must contain zero frontend inputs and zero original-checkout project-source inputs. Merely linking the original workspace source would fail that assertion. `gateway-graph.json` and `projection-fixture-graph.json` retain normalized dependency lists; `retained-projection.json` records bundle hashes and acceptance results. Temporary source/build files are removed afterward.

The real projection engine receives synthetic canonical company evidence through its retained canonical reader boundary. The fixture asserts entity identity, source identity, organization and workspace in the composed response, rejects missing authority and unauthorized departments before reading, ignores forged caller identity headers, and returns bounded JSON failure for a stalled owner. Fetch, HTTP and socket entrypoints are disabled; no hosted identity, data or provider is contacted.

This is G28's local removal/build/read acceptance. Its authenticated projection context and canonical rows are fixtures. It does **not** move or prove Web's remaining plan/decision/reconciliation authority and receipt verifier; those are the separate G15 boundary. No frontend is deleted from the working repository and no production change is performed.
