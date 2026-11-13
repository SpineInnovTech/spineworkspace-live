# Personal continuity

Platform Twin supports selecting Personal, explicitly saving a human note, reopening it after reload, resuming reasoning with that exact record, exporting the selected note and forgetting its contents. The verified principal and workspace own each record. AI answers are ephemeral and never automatically become human notes or organizational truth.

Pipeline owns the existing D1 Personal plane. Migration `services/pipeline/migrations/0019_personal_continuity.sql` creates versioned records and immutable command receipts there. It neither imports nor alters legacy mixed memory. Forgetting removes title/content while retaining minimal provenance and the command receipt. Thread correlation is user supplied, not proof of a historical chat transcript.

| Operation | Public Gateway route | Contract |
| --- | --- | --- |
| Select Personal | `POST /api/v1/personal-continuity/context` | `PersonalContextSelectSchema` → `PersonalContextEvidenceSchema` |
| List current notes | `GET /api/v1/personal-continuity` | `PersonalContinuityEvidenceSchema` |
| Save explicit note | `POST /api/v1/personal-continuity` | `PersonalMemorySaveSchema` → `PersonalContinuityAckSchema` |
| Read owned note/tombstone | `GET /api/v1/personal-continuity/{recordId}` | Exactly one evidence record |
| Forget content | `DELETE /api/v1/personal-continuity/{recordId}` | `PersonalMemoryDeleteSchema` → acknowledgement |
| Resume reasoning | Existing Twin ask/chat | Optional `personal_memory_id`; new question only, without business entity selection |

Schemas are exported from `@spineworkspace/contracts`. All operations require a verified product session and `x-expected-workspace-id`. Console BFF calls additionally require the current Board scope header and same-origin mutation. Machine API keys and host principals cannot use this surface. Responses are private/no-store; unauthorized record reads return 404 and unavailable owner reads never become empty success.

Use a stable request key across retries of the identical save/delete command. Acknowledgement is followed by independent detail/list readback. Changing content under the same key conflicts. Twin obtains saved content directly from Pipeline; the browser supplies only its record reference. Twin rereads current authority after model generation and suppresses the buffered answer if the record was forgotten, membership revoked, or context changed/expired.

Selecting Personal updates the retained active context for this organization and person across surfaces. Records additionally bind the current workspace; there is no cross-workspace memory transfer. The retained context table remains tenant/principal keyed.

Publication is held. Eventual readiness requires reviewed migration0019, aligned Gateway DB / Pipeline CACHE_DB / MCP context database, existing Pipeline/MCP service bindings, and private assertion secrets. Local fixture verification does not establish a live identity/model/provider connection.
