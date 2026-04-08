# Initial Hydration and Entity 360 Boundary

**Purpose:** Canonical product and implementation rule for connector-driven data loading, initial workspace hydration, and later Entity 360 linking.

**Use this doc when deciding:**

- what happens during onboarding and connector setup
- what must happen when a connector is added later from the workspace
- what the initial load is allowed to do
- where linking and deeper cognitive synthesis are allowed to happen

---

## 1. Canonical initial load flow

For the first setup and for every new connector added later, the same loading contract applies:

`Onboarding -> Schema Selection -> Click Connector -> Real Connection Flow -> Update Schema from Connector -> Loader -> Normalizer -> Workspace loads with basic data`

### Stage meanings

1. **Onboarding**
   The user selects mode, department, industry, company context, and workspace setup inputs.

2. **Schema Selection**
   The active tenant schema is chosen from the selected department, industry, and workspace context.

3. **Click Connector**
   The user selects the connector to bring into the workspace.

4. **Real Connection Flow**
   The system performs the actual connector connection work:
   - OAuth or credential exchange
   - account, workspace, and installation discovery
   - tenant binding
   - webhook and sync preparation

5. **Update Schema from Connector**
   Connector metadata and discovered source structure may expand or refine the tenant schema.
   This is schema growth, not linking.

6. **Loader**
   Raw source data enters the ingestion path.

7. **Normalizer**
   Data is extracted and shaped only according to the active schema.
   The Normalizer's job here is schema-constrained extraction, not cognitive linking.

8. **Workspace loads with basic data**
   The workspace should become useful immediately with schema-shaped, basic truth data.

---

## 2. Initial load rule

During the initial hydration path:

- no linking happens
- no Entity 360 synthesis happens
- no cognitive relationship building happens
- no later-stage cross-record intelligence fusion happens

Initial load exists to make the workspace usable with basic, schema-aligned data as fast as possible.

The workspace should load with:

- basic records
- basic views
- basic module data
- first useful operational truth

It should not wait for later cognitive enrichment before becoming useful.

### Initial sync phase

The initial hydration event should be a **creamy load only**:

- immediate after real connection
- capped and high-value
- fast enough to make the workspace useful

It should **not** perform the broader historical backfill in the same moment.

### Follow-up sync phases

After the initial creamy hydration:

- **Delayed full load** happens later in background, measured in days
- **Delta load** becomes the ongoing steady-state sync path

So the loading lifecycle is:

`Real connection -> Creamy load -> Delayed full load -> Delta load`

---

## 3. Repeat rule for every new connector

This same flow is not just for onboarding.

Whenever a user adds a new connector from inside the workspace, the same contract applies:

`New connection in workspace -> Real Connection Flow -> Schema update if needed -> Loader -> Normalizer -> Basic workspace data load`

This means the system must treat later connector additions as another hydration event, not as an Entity 360 linking event.

---

## 4. Where linking is allowed

Linking happens later, after the workspace already contains schema-shaped data.

Linking must be based on:

- the active schema
- the data already available in the workspace
- the cognitive layer's later-stage reasoning

### Canonical boundary

- **Connection flow hydrates**
- **Cognitive layer links**

This separation is mandatory.

---

## 5. Entity 360 boundary

Entity 360 is the correct place for later-stage linking and synthesis.

Entity 360 may connect:

- related records
- signals
- linked context
- later-stage cognitive understanding

But Entity 360 must not be part of the initial ingestion and first workspace hydration path.

### Therefore

- `Loader + Normalizer` prepare truth-shaped data
- `Workspace initial load` renders useful basic data
- `Entity 360` performs later linking and contextual synthesis

---

## 6. Implementation guardrails

When implementing onboarding or connector flows:

1. Do not replace real connection with connector intent capture only.
2. Do not block workspace hydration on Entity 360 or later cognitive linking.
3. Do not perform cross-record linking in the initial Normalizer hydration pass.
4. Do update tenant schema when connector metadata or source structure requires it.
5. Do ensure every later connector addition re-runs the same hydration contract.
6. Do keep the first hydration creamy-only; full backfill must be delayed.

---

## 7. Short product law

If we need one sentence to anchor implementation:

`Connections load data into the workspace first; Entity 360 links it later.`
