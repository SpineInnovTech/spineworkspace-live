# SpineWorkspace preview

Replit runs two development previews from this checkout. It does not publish.

## What this is

Spine InnovTech Private Limited makes SpineWorkspace. Public names: Spine Platform and Spine Workspace. The AI counterpart is Twin. The control step is Approval. Public marketing copy uses British English.

## Previews

The Run button is the Project workflow in `.replit`.

- Spine Platform: `apps/platform`, port 3002, preview port 80
- Spine Marketing: `apps/marketing`, port 5001, preview port 3000

Install with pnpm 10.4.1 and a frozen lockfile. Build `@spineworkspace/sdk` and `@spineworkspace/spine-schema` before the apps, because they import those packages from `dist`.

## Integrations

Connect **Bitbucket (Source Control)** in the Project Editor. The repository is `https://bitbucket.org/iworg/spineworkspace-live`. Sign in once there. Do not paste a token into chat or into a file.

Do not add Replit Auth. One Auth is the Gateway. Do not add Replit Database as a business store. Neon and D1 remain the stores. A connector may read or write a named service only after someone connects it in the Project Editor.

Do not approve Replit AI Integrations. If the Project Editor asks to add OpenAI, Anthropic, Google, Grok, or OpenRouter as "Replit managed", choose Dismiss. Do not approve that prompt, and do not supply a provider API key afterwards. Naming one of those providers in a build prompt makes Agent attach Replit-managed credentials and bill usage to Replit credits. This preview does not call those providers. Model choice, routing, metering, and execution stay in the Spine AI Model Control Plane. A provider key does not go in Replit Secrets for this preview either.

## Boundaries

- Bitbucket `iworg/spineworkspace-live` is the source. This Repl is a preview.
- Do not add a `[deployment]` section, a secret, or a token to the project files. Secrets stay in Replit Secrets.
- An external access token is minted in the Project's Publishing settings and shown once. Store it in Bitbucket as a secured variable. Send it as `Authorization: Bearer`. It is for API calls to a private dev URL or a private deployment, not for opening the preview in a browser.
- Do not deploy Workers, change DNS, or treat a preview as production.
- Project skills live in `.agents/skills`. For Expo or EAS work, load `expo-overview` first.
