# Dev/prod operating environments

Founder decision, 2026-10-23: use development and production only; founder testing uses production. Do not provision a parallel test/staging/UAT Worker mesh until a later explicit decision.

## Live estate and retirement

Cloudflare account 3b815e3cd31a7ce892c2c65ea8873387 contained 54 Workers, not three sets of approximately 50. All 54 settings and 62 custom-domain attachments were inspected. No retained Worker had a service binding or configured HTTP reference to the three test Workers. Zone Worker route lists for the product and corporate zones were empty. Test frontends had no database, queue, Durable Object or other stateful bindings.

Removed with force=false after detaching their domains:

- spineworkspace-web-test: 20 test product host attachments.
- spineworkspace-marketing-test: marketing-site.test.spineworkspace.com.
- spineinnovtech-marketing-test: test.spineinnovtech.com. Its deployed source was archived privately before retirement; the corporate site source remains owned by the separate corporate repository.
- spineworkspace-marketing-local: an unbound duplicate with assets only, no custom domain and no inbound service bindings. Its implementation remains in apps/marketing.

Post-operation verification: 50 Workers and 40 custom domains remain; zero test/staging/preview Workers and zero test custom domains remain. Existing dev domains remain attached to their owners. Product frontend, identity, Gateway and MCP production owners were retained. No stored application data, database, bucket, queue or identity record was deleted. The bounded temporary artifact-upload namespace is separate cleanup of this session's own build transfer.

Machine-readable inventory: dev-prod-worker-estate.json. Source/settings/domain rollback records are in the private release workspace. Restoring a retired frontend would require rebuilding its preserved source, publishing it explicitly and reattaching its recorded domains. The decision is retirement, not an automatic redirect of identity/protocol hosts.

## Configuration and guardrails

config/platform-bindings.yaml remains the environment authority: active deployment environments and UI picker are dev/prod. Local is a development execution mode. Historical test/UAT configuration inputs remain offline reference material; compiler compatibility does not authorize publication.

Supported release scripts reject retired/unknown lanes before credential access or publication. CI choices and environment registration expose dev/prod. Browser app test Worker configurations and deploy/build scripts were removed. Raw top-level service fallback is refused when an explicit environment is missing; dev helper commands no longer silently deploy a production-named top-level service.

Proof: 22/22 Node policy/release tests, including calls through every maintained shell publisher with retired lanes; 37/37 configuration tests across 13 files; release YAML parses, affected shell syntax checks and deployment policy pass. Existing production branch, manual confirmation, evidence and protected-environment controls are retained. This record is not a claim that every historical deployment helper or offline manifest has been regenerated.

## Production browser release

Marketing source 5603f450eeb837418e5777267969953aed71b0db was published as version 789cb885-0cba-42f9-aa4a-9aaa2a203e49, deployment 1c103184-9e18-4497-90ad-cdaf32700ced, 100%. The browser rendered spineworkspace.com successfully. The existing Get started CTA intentionally leads to the evaluation form under the locked marketing copy; it is not a sign-in link.

The frontend's attempted 30-second CPU version upload was rejected with Cloudflare 100328: CPU limits are unsupported on Workers Free. The existing production web version 75e182e2-39a5-4cd9-8daa-8ec2e384de2f remained at 100%. The user said they would enable Workers Paid and asked the agent to wait. No subscription or billing setting was changed by this agent. Publication and signed-in review remain in progress, with a later Magic UI presentation request added to the authorized work.
