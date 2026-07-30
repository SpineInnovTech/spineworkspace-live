# 05 — Login, Signup, Marketplace Onboarding and Activation

**Governing contracts:**

- [`../architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](../architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)
- [`../architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`](../architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md)

## Routes

```text
/login
/signup
/onboarding/welcome
/onboarding/profile
/onboarding/role
/onboarding/workspace
/onboarding/consent
/onboarding/activation
/onboarding/complete
/marketplace/onboarding/:installationAttemptId
```

## Entry contexts

The Product supports three entry contexts:

| Entry | Artifact | Completion surface |
| --- | --- | --- |
| Direct browser | IntegrateWise Workbench | Full browser Workbench |
| Plugin marketplace/directory | **IW-Spine-Network Plugin** | Focused host UI with optional **Open Workbench** |
| MCP marketplace/registry | **IW-Spine-Network MCP** | MCP client plus full browser Workbench hand-off |

The originating marketplace, installation identifier, return target and package
type must be preserved server-side through authentication and activation.

## Login

The login page includes:

- IntegrateWise identity;
- email or supported identity-provider continuation;
- marketplace-origin and package context when present;
- loading, validation and recoverable error states;
- link to signup;
- responsive browser and host-window behavior.

Successful login resumes the real installation or onboarding attempt. It does
not create a deterministic demo persona or infer a tenant in the browser.

## Signup

The signup page collects the minimum information required to establish an
IntegrateWise identity and onboarding session:

- name;
- work email;
- organization name;
- terms and privacy acknowledgement;
- preserved marketplace-origin context.

Successful signup continues the real tenant/workspace creation flow.

## Onboarding data

Collect or resolve:

- primary objective;
- industry and company size;
- name and job title;
- department, department role and seniority;
- organization role;
- workspace name and type;
- initial preferred views;
- originating Plugin or MCP installation;
- requested capabilities and connection scope.

The Platform is authoritative for user, tenant, workspace, membership, role,
permissions and installation binding.

## Role and workspace resolution

The role/workspace step shows only server-authoritative options and previews:

- available or newly created workspace;
- assigned department and role;
- organization access level;
- Work views returned by Discovery;
- Platform modules permitted for the user;
- installation authority and requested scopes.

A browser cannot establish authority by sending tenant, role or permission
values.

## Consent

Consent must distinguish:

1. installation of the Plugin or MCP package;
2. IntegrateWise tenant/workspace binding;
3. requested IW Spine Tools capabilities;
4. provider/project/resource scopes where a native marketplace package is involved;
5. retention, write/action and approval policy;
6. direct connector authorization or explicit delegated host capability.

Host-connected applications are not automatically inherited. Persistent use
requires a supported delegated capability binding or a direct IntegrateWise
connector.

## Real activation sequence

```text
Marketplace installation or direct onboarding started
→ identity confirmed
→ tenant/workspace resolved or created
→ membership and installation authority verified
→ consent recorded
→ Customer Zero-proven activation profile applied
→ permitted connectors/capabilities discovered
→ initial connection binding created where authorized
→ hydration and projection compilation started
→ Plugin surface or browser Workbench becomes available
```

Every displayed stage comes from a real Platform installation/activation state.
The UI may enter the Product while hydration continues, but it must render
`pending`, `partial` or `degraded` accurately.

No mock, fake, seeded or simulated success may replace a missing identity,
installation, connector, sync or activation response.

## Plugin marketplace completion

For **IW-Spine-Network Plugin**:

```text
Plugin install
→ IntegrateWise OAuth and consent
→ tenant/workspace activation
→ host receives declared IW tools/resources
→ host renders focused IW control surface
```

The focused surface may show current work/context, network status, search and
selection controls, proposals, evidence, approval confirmation, execution
progress and **Open Workbench**.

The host remains the conversation and agent controller. The widget is sandboxed
and calls declared IW server tools through the host bridge.

## MCP marketplace completion

For **IW-Spine-Network MCP**:

```text
MCP connect
→ IntegrateWise OAuth, tenant selection and consent
→ exact 19-tool IW Spine Tools catalog returned
→ text/JSON available to ordinary MCP clients
→ focused widgets available to compatible hosts
→ Open Workbench resumes the same tenant/workspace
```

The full browser Workbench operates independently of ChatGPT or another MCP
client.

## Activation states

The frontend handles at least:

```text
initiated
identity_required
workspace_required
consent_required
binding
hydrating
active
partial
degraded
failed
revoked
unavailable
```

Failure states include a stable error code, retryability, remediation action and
correlation identifier. The frontend does not convert failures into empty or
successful demo states.

## Completion

The completion surface shows:

- resolved user, organization and workspace;
- marketplace source and package type;
- department and role;
- enabled Work views and Platform modules;
- direct and delegated connection origins;
- activation and hydration state;
- available governed capabilities;
- **Open Workbench** or return-to-host action.

Do not auto-redirect before the user can inspect the activation result and any
partial/degraded condition.
