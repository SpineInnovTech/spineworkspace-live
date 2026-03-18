# Flow B: Unstructured Context Integration (Documents, Emails, and Evidence to Spine + Knowledge)

Flow B is the IntegrateWise data pipeline for unstructured and semi-structured content — documents, PDFs, emails, chat transcripts, and images — transforming it into contextually rich evidence attached to the Adaptive Spine. Unlike Flow A (which ingests structured records as core truth) and Flow C (which handles AI conversations and is kept separate from the Spine), Flow B focuses on linking unstructured artifacts to the relevant structured entities in the Spine. The goal is to enrich the Spine's single source of truth with contextual evidence, without forcing unstructured data into rigid fields or altering authoritative records.

**Truth boundary:** Flow B creates truth rows in the Spine (structured references: `context_extractions`, `files` tables) and retrieval-optimized content in the Knowledge store (chunks + embeddings). The Spine owns "what documents exist and what was extracted"; Knowledge owns the searchable content. Both are linked by `(tenant_id, entity_type, entity_id)`.

**End-to-end validation:** For the step-by-step technical appendix with implementation details, see [FULL_DATA_FLOW_SPEC.md §20](FULL_DATA_FLOW_SPEC.md#20-technical-appendix--end-to-end-validation-flow-b-unstructured-context-integration).

---

## 1. Key Characteristics

- **Purpose:** Integrate enterprise communications and documents as contextual knowledge. An email exchange with a customer is ingested and linked to that customer's Account in the Spine, and possibly to related structured records like a support ticket or sales deal. This adds valuable background to the customer's profile without overwriting any structured fields in the Spine.
- **Data Type:** Handles unstructured/semi-structured content — full text of emails, content of PDFs or images (via OCR), chat logs. This data is treated as contextual evidence, not as primary truth on its own.
- **Truth Status:** Flow B data is not itself considered "truth" (in the sense of canonical facts or metrics), but rather vetted contextual links to truth. The existence of an email or document and its association with a Spine entity is recorded as a fact the system knows, but the content of that email is used as supporting context rather than a direct driver of automated changes. Flow B enriches the Spine's truth with evidence and narrative context without storing large blobs of text in the core database.
- **Governance:** Flow B ingestion is user-driven and governed by design rather than requiring case-by-case approvals. Users or admins choose which unstructured sources to connect (linking an email inbox or enabling a document repository integration), and from that point ingestion runs automatically. Any use of Flow B content in automation still goes through the main governance loop: if the AI uses data from an email to recommend an action, that recommendation must pass the Think → Govern → HITL → Act sequence. Because Flow B data originates from authentic enterprise sources (actual emails, documents), it is inherently more trustworthy than AI-generated content and does not require a special triage step — it is effectively approved by virtue of being produced by users and systems. Flow B preserves safety by never automatically converting unstructured content into structured facts; it remains as supporting evidence until acted upon by users or governed AI processes.

---

## 2. End-to-End Data Path

| Step  | Stage                        | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Components                                                          | Output                                                                             |
| ----- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **1** | **Ingestion (Entry)**        | Unstructured artifact is captured. A Flow B connector (documents, emails, chat logs, images) or the direct ingest API (`POST /api/v1/knowledge/ingest`) receives the item from the source system (e.g., email from Outlook, PDF from SharePoint, image file upload). Raw content and metadata are handed to the pipeline.                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Integration Connector (System API), Ingest API                      | Pipeline (raw content + metadata enqueued)                                         |
| **2** | **Processing Pipeline**      | 8-stage pipeline cleans and transforms the content. The unstructured payload flows through the same eight stages as structured data (Analyze → Classify → Filter → Refine → Extract → Validate → Sanity Scan → Sectorize), with entity extraction enabled for text and metadata. The Refiner performs text extraction (OCR for images/scanned PDFs, parsing for DOCX/HTML). The Extractor identifies named entities, key phrases, sentiment, and summaries from the extracted text.                                                                                                                                                                                                                                                                                        | Loader Service (runs pipeline), Normalizer Service (transformation) | Prepared data (structured metadata + extracted text) ready for storage and linking |
| **3** | **Entity Linking**           | Unstructured content is linked to a Spine entity. During the Classify/Filter stages, the Normalizer determines the artifact type (Email, Document, Image) and identifies the corresponding Spine entity it relates to. An email from alice@client.com is associated with the Account or Contact in the Spine that has that email address; a PDF labeled with a project name is linked to the matching Project entity. The pipeline attaches `tenant_id`, the target `entity_type` (Spine domain), and the specific `entity_id` to every piece of content. Only content relevant to the tenant's configured domains is accepted; irrelevant or disallowed types are filtered out.                                                                                           | Pipeline Classify + Filter stages, Schema Router                    | Content linked by `(tenant_id, entity_type, entity_id)`                            |
| **4** | **Write to Spine**           | Structured references and metadata are stored in the Spine. The Sectorizer commits structured representations to the Spine rather than storing entire files or long texts. The system creates reference entries: an Email record (subject, date, participants, reference ID) or a Document record (file name, type, associated entity). These reside in Spine tables (`context_extractions` for parsed text snippets, `files` for attachments) with foreign keys (`entity_type`, `entity_id`) pointing to their parent structured entity. The Spine now knows that "Account ABC has 3 related emails and 1 linked PDF." No large unstructured blobs are stored directly — only lightweight pointers and summaries. Raw file binaries go to R2 (Cloudflare object storage). | Normalizer Sectorizer, Spine-v2 (`POST /v1/spine/{entity_type}`)    | Spine tables: `context_extractions`, `files`                                       |
| **5** | **Write to Knowledge Store** | Content is indexed for retrieval. In parallel with the Spine write, the Normalizer passes unstructured content (with Spine linkage keys) to the Knowledge ingestion process via `KNOWLEDGE_QUEUE`. The Knowledge service breaks content into searchable chunks (512–1024 tokens with overlap), generates semantic embeddings, and stores them with `tenant_id`, `entity_type`, `entity_id`. The full text of the email or document is available for semantic and keyword search. The Knowledge store is optimized for retrieval, not the system-of-record; it supplies rich context when needed without bloating the Spine.                                                                                                                                                | Knowledge Service, KNOWLEDGE_QUEUE                                  | Knowledge store: chunks + embeddings (Supabase + pgVector)                         |
| **6** | **Utilization**              | Spine and Knowledge are fused for Entity 360 and AI analysis. Entity 360 aggregates Spine domain data (Flow A structured records) + `context_extractions` (Flow B structured signals) + `files` metadata (Flow B file references) + Knowledge chunks (Flow B content). The join key is `(tenant_id, entity_type, entity_id)`. Think can cite specific Knowledge chunks as `evidence_refs` in action proposals. The Evidence Drawer in the UI fetches these chunks by reference, showing the user the source document and context.                                                                                                                                                                                                                                          | Entity 360, Think, Evidence Drawer, BFF                             | Fused entity view with evidence citations                                          |

---

## 3. Ingestion Entry Points

Unstructured content enters the system through multiple channels, all converging on the same pipeline.

- **File Upload API:** Users upload documents via the workspace UI. The front-end calls `POST /api/v1/knowledge/ingest` with the file payload, `tenant_id`, and optional entity context (`entity_type`, `entity_id`) if uploading from an entity detail view.
- **Connector-Sourced Documents:** Some connectors (Google Drive, Confluence, SharePoint) return documents as part of their sync. The Loader recognizes these as `data_kind: file` in the `PipelineEnvelope.meta` and routes them into the Flow B path.
- **Email Attachments:** Email connectors (Gmail, Outlook) return both structured email metadata (Flow A) and attachments (Flow B). The pipeline splits the envelope: metadata goes through Flow A's sectorize; attachments go through Flow B's ingest.
- **Chat Transcripts:** Communication connectors (Slack, Teams) produce conversation threads. Key metadata (participants, timestamps, channels) flows through Flow A; the conversation content flows through Flow B for chunking and Knowledge storage.

The `data_kind` field in `PipelineEnvelope.meta` determines whether a record follows Flow A (`entity` / `activity` / `event`) or Flow B (`file` / `unknown` with unstructured content).

---

## 4. Entity Linking (Anchoring to Spine Truth)

Every piece of unstructured content must be anchored to a Spine entity to be useful in Entity 360 and Think.

- **Explicit Link:** When the user uploads a document from an entity detail view (e.g., "Upload contract for Account X"), the `entity_type` and `entity_id` are provided by the UI. The pipeline carries these through all stages.
- **Connector-Inferred Link:** When a connector returns a document (e.g., a Salesforce attachment), the connector metadata includes the parent entity reference. The pipeline maps this to the corresponding Spine entity identity.
- **Content-Based Inference:** If no explicit link exists, the Extractor stage attempts to infer the entity link by matching extracted named entities (company names, contact names) against existing Spine records for the tenant. This is a best-effort match with a confidence threshold.
- **Unlinked Bucket:** Content that cannot be linked to any Spine entity is stored with `entity_type: null`, `entity_id: null` in the Knowledge store. It is accessible via full-text search but does not appear in Entity 360 views. A background job or manual UI action can later link it to the correct entity.

**Rule:** All entity links use `(tenant_id, entity_type, entity_id)` where `entity_id` is the Spine identity (`source_id` or `spine_id`). The Spine is the single source of entity identity.

---

## 5. Dual Write — Spine + Knowledge

Flow B is unique in producing a **dual write**: structured references to the Spine, and content chunks to Knowledge. Both are essential and serve different purposes.

### 5.1 Spine Write (Structured References)

| Table                 | Fields                                                                                                                                                                  | Purpose                                                |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `context_extractions` | `tenant_id`, `entity_type`, `entity_id`, `source`, `source_id`, `extraction_type` (summary, key_phrases, entities), `extracted_data` (JSON), `confidence`, `created_at` | Structured signals extracted from unstructured content |
| `files`               | `tenant_id`, `entity_type`, `entity_id`, `filename`, `mime_type`, `size_bytes`, `storage_path` (R2 object key), `source`, `source_id`, `created_at`                     | File metadata references; actual binary in R2          |

Both writes use `POST /v1/spine/{entity_type}` (primary route; `/api/write` legacy compatible). The write triggers `record_spine_field_observation` so `spine_schema_registry` grows with any new extraction fields.

### 5.2 Knowledge Write (Content Chunks + Embeddings)

| Field                                | Description                             |
| ------------------------------------ | --------------------------------------- |
| `tenant_id`                          | Tenant isolation                        |
| `entity_type`, `entity_id`           | Spine entity link                       |
| `chunk_text`                         | Text content of the chunk               |
| `embedding`                          | Vector embedding (pgVector)             |
| `source`, `source_id`, `source_type` | Origin tracking (document, email, chat) |
| `chunk_index`                        | Position within the source document     |
| `metadata`                           | Page number, section heading, etc.      |
| `created_at`                         | Timestamp                               |

The pipeline enqueues chunks to `KNOWLEDGE_QUEUE` with `tenant_id`, `entity_type`, `entity_id`, `content`, `source_type`. The Knowledge service consumes from the queue and performs chunking, embedding, and storage.

**Knowledge vs Knowledge UI:** **Knowledge** (Flow B) = document chunks, embeddings, entity-linked; written by Normalizer/ingest; read by Entity 360. **Knowledge UI** (Flow C) = triage write space + compounding space (separate store/schema); Entity 360 does not read Knowledge UI by default (only when `link_knowledge_ui_to_entity360` is true).

---

## 6. How Flow B Aligns with Adaptive Spine Principles

### 6.1 Maintaining the Truth Boundary

Flow B strictly respects the Spine's role as SSOT. Unstructured content never overwrites or alters the canonical truth fields in the Spine — instead, it attaches as contextual evidence. The Spine is populated exclusively by either actual records from systems (Flow A) or well-defined references to genuine artifacts like emails and files (Flow B). The ground truth used for analytics and KPIs remains the validated structured data, while Flow B's contributions serve to deepen understanding without distorting that truth.

### 6.2 Schema Alignment and Entity Consistency

Flow B extends the Spine's schema without breaking it. The pipeline's Filter stage uses the tenant's `tenant_spine_config` and Schema Router output to ensure that only recognized entity types and allowed domains are accepted. Unstructured items are classified (Email, Document) and dropped if they don't correspond to a defined Spine entity or a configured domain for that tenant. Content is always linked to an existing Spine entity via `(entity_type, entity_id)`. There is no separate or duplicate identity — the Spine remains the single point of reference for all entities. By attaching entity identifiers to every fragment of Flow B content, unstructured data is always contextualized by, and retrievable through, the structured Spine object it relates to. This enriches the Spine's context without force-fitting unstructured data into structured fields — it preserves schema integrity by keeping unstructured content in its own domain (Knowledge layer) while using Spine schema keys to integrate it.

### 6.3 Governance and Human Oversight

Flow B operates under the same human-in-the-loop and policy frameworks as the rest of the platform:

- **Security and privacy:** The pipeline detects and redacts sensitive fields in documents or emails if required by compliance (Validator/Sanity stages).
- **Policy enforcement:** When Flow B content is used in the cognitive loop, the same policy engine (Govern) applies. If an email contains confidential data, the AI's proposals involving that data can be restricted by policy.
- **Action approval:** Any action triggered by Flow B information must pass through standard human approval. If the AI reads a contract PDF (Flow B) and suggests updating a billing detail (Flow A) because of a clause, the actual update only occurs if a user approves it through the HITL step.

This layered approach upholds the Adaptive Spine's ethos of human governance: Flow B gives the AI and users richer knowledge to work with, but the authority to act on that knowledge remains firmly with the user.

---

## 7. Flow B vs Flow A vs Flow C

| Dimension                | Flow A (Structured Truth)                   | Flow B (Unstructured Context)                              | Flow C (AI Chat + Knowledge UI)                                  |
| ------------------------ | ------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| **Data type**            | Structured records (CRM, billing, support)  | Unstructured artifacts (docs, emails, PDFs, images, chats) | AI-generated content (chat sessions, summaries, recommendations) |
| **Truth status**         | Primary truth — canonical facts and metrics | Vetted contextual links — evidence attached to truth       | Not truth — governed knowledge; never writes to Spine directly   |
| **Spine write**          | Yes, direct — domain tables via sectorize   | Yes, direct — `context_extractions` + `files` tables       | No — lands in D1 buffer then Compounding Space                   |
| **Knowledge write**      | Optional (via KNOWLEDGE_QUEUE)              | Yes — chunks + embeddings in Knowledge store               | Yes — Compounding Space (separate from Knowledge)                |
| **Entity linking**       | Connector-provided entity_type + source_id  | Explicit / connector-inferred / content-based inference    | Optional entity context from session                             |
| **Approval required**    | No (automated pipeline)                     | No (user-driven source connection)                         | Yes (Triage Bot + user approval for Compounding Space)           |
| **Governance**           | Standard pipeline + Act governance          | Standard pipeline + Act governance                         | Triage + approval + Act governance                               |
| **Entity 360 inclusion** | Always                                      | Always (Spine refs + Knowledge chunks)                     | Optional (only when `link_knowledge_ui_to_entity360` = true)     |

---

## 8. Summary

Flow B transforms enterprise communications and documents into structured knowledge attached to the Spine, enhancing decision-making without eroding data integrity. It complements Flow A by providing the _why_ and _how_ behind the numbers, and it contrasts with Flow C by dealing in actual enterprise artifacts rather than AI dialog.

By adhering to the Adaptive Spine's principles, Flow B ensures that unstructured context enters the system in a controlled, schema-aligned manner, is linked to what the organization already recognizes as truth, and remains subject to the same oversight and approval apparatus as any structured data-driven action. This allows IntegrateWise to tap into the wealth of institutional knowledge hidden in communications and documents, turning it into readily accessible context and insight — all without compromising the fidelity or reliability of the core Single Source of Truth.

```
Ingest (upload/connector) → 8-Stage Pipeline (text extraction + NLP)
  → Entity Linking (explicit / inferred / content-based)
  → Spine (context_extractions, files) + Knowledge (chunks + embeddings)
  → Entity 360 fuses Spine + Knowledge by (entity_type, entity_id)
  → Think cites Knowledge chunks as evidence_refs
  → Govern → HITL → Act (governed actions only)
```
