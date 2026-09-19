/**
 * Session Ingest Workflow
 *
 * Durable per-session pipeline — each ingest gets its own workflow instance so
 * retries, backoff, and crash recovery are handled by the platform, not code.
 *
 * Steps:
 *   1. persist-raw      -> raw JSONL into R2
 *   2. index-d1         -> session + message rows into D1
 *   3. embed            -> Workers AI embedding -> Vectorize upsert
 *   4. cache            -> KV index keys
 *   5. memory-update    -> SessionMemoryDO hot window + coordinator watermark
 *
 * Doctrine: this pipeline writes SESSION memory only. Canonical organizational
 * memory promotion belongs to services/pipeline/memory-promoter.
 */

import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from "cloudflare:workers";
import type { Env } from "../types";
import { sessionEmbedText, embedText } from "../memory/embed";

export interface SessionIngestParams {
  session_id: string;
  source: string;
  batch_id?: string;
  metadata: {
    title: string;
    datetime: string;
    timestamp: number;
    date: string;
    message_count: number;
    participants: string[];
    duration_seconds: number | null;
    original_path: string;
    tags: string[];
    summary: string;
    metadata: Record<string, unknown>;
  };
  messages: Array<{
    role: string;
    content: string;
    reasoning_content?: string;
    tool_calls?: unknown[];
    message_id?: string;
    timestamp?: string;
  }>;
  raw_content?: string;
}

export class SessionIngestWorkflow extends WorkflowEntrypoint<Env, SessionIngestParams> {
  async run(event: WorkflowEvent<SessionIngestParams>, step: WorkflowStep) {
    const p = event.payload;
    const r2Key = `sessions/${p.source}/${p.metadata.date.slice(0, 4)}/${p.metadata.date.slice(5, 7)}/${p.metadata.date.slice(8, 10)}/${p.session_id}.jsonl`;

    await step.do("persist-raw", async () => {
      const body = p.raw_content ?? p.messages.map((m) => JSON.stringify(m)).join("\n");
      await this.env.SESSION_LOGS_R2.put(r2Key, body, {
        httpMetadata: { contentType: "application/x-ndjson" },
        customMetadata: { session_id: p.session_id, source: p.source },
      });
      return r2Key;
    });

    await step.do("index-d1", async () => {
      const now = new Date().toISOString();
      const m = p.metadata;
      await this.env.SESSION_LOGS_DB.prepare(
        `INSERT OR REPLACE INTO session_registry
         (id, source, date, datetime, timestamp, title, message_count, participants_json,
          duration_seconds, path, original_path, tags_json, summary, metadata_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          p.session_id,
          p.source,
          m.date,
          m.datetime,
          m.timestamp,
          m.title,
          m.message_count,
          JSON.stringify(m.participants),
          m.duration_seconds,
          r2Key,
          m.original_path,
          JSON.stringify(m.tags),
          m.summary || null,
          JSON.stringify(m.metadata),
          now,
          now
        )
        .run();

      const stmt = this.env.SESSION_LOGS_DB.prepare(
        `INSERT OR REPLACE INTO session_messages
         (id, session_id, role, content, reasoning_content, tool_calls_json, message_id, timestamp, sequence, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const batch = p.messages.map((msg, i) =>
        stmt.bind(
          `${p.session_id}-${i}`,
          p.session_id,
          msg.role,
          msg.content,
          msg.reasoning_content ?? null,
          msg.tool_calls ? JSON.stringify(msg.tool_calls) : null,
          msg.message_id ?? null,
          msg.timestamp ?? m.datetime,
          i,
          now
        )
      );
      for (let i = 0; i < batch.length; i += 50) {
        await this.env.SESSION_LOGS_DB.batch(batch.slice(i, i + 50));
      }
    });

    const embedded = await step.do("embed", async () => {
      try {
        const firstUser = p.messages.find((m) => m.role === "user")?.content;
        const vec = await embedText(
          this.env,
          sessionEmbedText({
            title: p.metadata.title,
            summary: p.metadata.summary,
            firstMessage: firstUser,
            source: p.source,
          })
        );
        await this.env.SESSION_MEMORY_INDEX.upsert([
          {
            id: p.session_id,
            values: vec,
            metadata: {
              source: p.source,
              date: p.metadata.date,
              title: p.metadata.title.slice(0, 200),
            },
          },
        ]);
        return true;
      } catch {
        return false; // embedding failure never blocks ingest
      }
    });

    await step.do("cache", async () => {
      const idxKey = `index:by_source:${p.source}`;
      const existing = (await this.env.SESSION_LOGS_KV.get<string[]>(idxKey, "json")) ?? [];
      await this.env.SESSION_LOGS_KV.put(
        idxKey,
        JSON.stringify(
          [p.session_id, ...existing.filter((id) => id !== p.session_id)].slice(0, 500)
        )
      );
      await this.env.SESSION_LOGS_KV.put(
        `session:${p.session_id}`,
        JSON.stringify({ ...p.metadata, path: r2Key, source: p.source, embedded })
      );
    });

    await step.do("memory-update", async () => {
      const memId = this.env.SESSION_MEMORY.idFromName(p.source);
      await this.env.SESSION_MEMORY.get(memId).fetch("https://do/update", {
        method: "POST",
        body: JSON.stringify({
          id: p.session_id,
          title: p.metadata.title,
          datetime: p.metadata.datetime,
          message_count: p.metadata.message_count,
          embedded,
          source: p.source,
        }),
      });
      const coordId = this.env.INGEST_COORDINATOR.idFromName("global");
      await this.env.INGEST_COORDINATOR.get(coordId).fetch("https://do/mark", {
        method: "POST",
        body: JSON.stringify({ id: p.session_id, source: p.source, datetime: p.metadata.datetime }),
      });
      if (p.batch_id) {
        await this.env.INGEST_COORDINATOR.get(coordId).fetch("https://do/batch/done", {
          method: "POST",
          body: JSON.stringify({ batch_id: p.batch_id }),
        });
      }
    });

    return { session_id: p.session_id, path: r2Key, embedded };
  }
}
