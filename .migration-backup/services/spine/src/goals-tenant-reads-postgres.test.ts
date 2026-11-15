import { readFileSync } from "node:fs";
import { URL as NodeURL } from "node:url";
import { Hono } from "hono";
import { Client } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { mountGoalsNeonRoutes } from "./goals-neon-routes";

const databaseUrl = process.env.SPINE_LOCAL_GOALS_TEST_DATABASE_URL;
const required = process.env.SPINE_LOCAL_STORAGE_TEST_REQUIRED === "true";
const localSuite = databaseUrl || required ? describe : describe.skip;
const connection = vi.hoisted(() => ({
  query: undefined as
    | undefined
    | ((strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>),
}));
vi.mock("./relational-store-binding", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./relational-store-binding")>()),
  workbenchPostgresSql: () => connection.query,
}));

localSuite("goal reads reject legacy foreign-tenant references (local PostgreSQL)", () => {
  let client: Client;
  const app = new Hono();
  mountGoalsNeonRoutes(app);
  beforeAll(async () => {
    if (!databaseUrl) throw new Error("Required local PostgreSQL test URL is missing");
    const target = new NodeURL(databaseUrl);
    if (
      !["postgres:", "postgresql:"].includes(target.protocol) ||
      target.hostname !== "127.0.0.1" ||
      target.username !== "postgres" ||
      target.password !== "" ||
      target.search !== "" ||
      target.hash !== "" ||
      target.pathname !== "/goals_review" ||
      process.env.SPINE_LOCAL_STORAGE_TEST_OWNED !== "true"
    )
      throw new Error("Disposable owned local goals_review database required");
    client = new Client({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
    await client.connect();
    await client.query(
      "CREATE SCHEMA IF NOT EXISTS platform; CREATE SCHEMA IF NOT EXISTS spine; CREATE TABLE IF NOT EXISTS platform.tenants(id TEXT PRIMARY KEY)"
    );
    // Test defense in depth against legacy rows, before migration108 rejects them.
    await client.query(
      readFileSync(
        new NodeURL("../../../sql-migrations/107_goals_based_organization.sql", import.meta.url),
        "utf8"
      )
    );
    connection.query = async (strings, ...values) =>
      (
        await client.query(
          strings.reduce((query, part, index) => query + (index ? `$${index}` : "") + part, ""),
          values
        )
      ).rows;
  });
  beforeEach(async () => {
    await client.query("TRUNCATE platform.tenants CASCADE");
    await client.query(`INSERT INTO platform.tenants VALUES('tenant-a'),('tenant-b');
      INSERT INTO spine.organization_operating_profiles(profile_id,tenant_id,version,primary_category,owner_id) VALUES('profile-a','tenant-a',1,'product','person-a');
      INSERT INTO spine.organization_objectives(objective_id,tenant_id,profile_version,title,owner_id) VALUES('objective-a','tenant-a',1,'Local objective','person-a'),('objective-b','tenant-b',1,'Foreign confidential objective','person-b');
      INSERT INTO spine.organization_goals(goal_id,tenant_id,objective_id,profile_version,title,owner_id,account_id) VALUES('goal-a','tenant-a','objective-a',1,'Local goal','person-a','account-a'),('goal-b','tenant-b','objective-b',1,'Foreign confidential goal','person-b','account-a'),('legacy-invalid-goal','tenant-a','objective-b',1,'Invalid link','person-a','account-a');
      INSERT INTO spine.metric_definitions(metric_id,definition_version,tenant_id,metric_key,name,formula_or_aggregation,output_unit,direction) VALUES('metric-a',1,'tenant-a','revenue','Revenue','sum','usd','higher_is_better');
      INSERT INTO spine.goal_metric_targets(target_id,tenant_id,goal_id,goal_version,metric_id,definition_version,direction,owner_id,effective_version) VALUES('target-a','tenant-a','goal-a',1,'metric-a',1,'higher_is_better','person-a',1);
      INSERT INTO spine.goal_evaluations(evaluation_id,tenant_id,goal_id,goal_version,target_id,target_version,result) VALUES('evaluation-a','tenant-a','goal-a',1,'target-a',1,'unknown'),('legacy-invalid-evaluation','tenant-a','goal-b',1,'target-b',1,'unknown');`);
  });
  afterAll(async () => {
    connection.query = undefined;
    await client?.end();
  });

  it.each(["", "?account_id=account-a"])(
    "filters foreign objective joins on the goals route %s",
    async (suffix) => {
      const response = await app.request(`/api/v1/spine/goals${suffix}`, {
        headers: { "x-tenant-id": "tenant-a" },
      });
      expect(response.status).toBe(200);
      const body = (await response.json()) as { goals: Array<{ goal_id: string }> };
      expect(body.goals.map((row) => row.goal_id)).toEqual(["goal-a"]);
      expect(JSON.stringify(body)).not.toContain("Foreign confidential");
    }
  );

  it.each(["", "?account_id=account-a"])(
    "filters foreign goal joins on the context route %s",
    async (suffix) => {
      const response = await app.request(`/api/v1/spine/goals/context${suffix}`, {
        headers: { "x-tenant-id": "tenant-a" },
      });
      expect(response.status).toBe(200);
      const body = (await response.json()) as { evaluations: Array<{ evaluation_id: string }> };
      expect(body.evaluations.map((row) => row.evaluation_id)).toEqual(["evaluation-a"]);
      expect(JSON.stringify(body)).not.toContain("Foreign confidential");
    }
  );

  it.each(["", "?account_id=account-a"])(
    "orders replay by actual measurement chronology and excludes superseded scope %s",
    async (suffix) => {
      await client.query(`DELETE FROM spine.goal_evaluations;
      INSERT INTO spine.metric_observations(observation_id,tenant_id,metric_id,definition_version,binding_version,goal_id,unit,calculated_at)
      VALUES('old','tenant-a','metric-a',1,1,'goal-a','usd','2026-10-01'),('new','tenant-a','metric-a',1,1,'goal-a','usd','2026-10-20');
      INSERT INTO spine.goal_evaluations(evaluation_id,tenant_id,goal_id,goal_version,target_id,target_version,observation_id,result,evaluated_at)
      VALUES('old-replayed-later','tenant-a','goal-a',1,'target-a',1,'old','at_risk','2026-10-28'),('new-replayed-first','tenant-a','goal-a',1,'target-a',1,'new','on_track','2026-10-21'),
      ('wrong-goal-version','tenant-a','goal-a',2,'target-a',1,'new','on_track','2026-10-29'),('wrong-target-version','tenant-a','goal-a',1,'target-a',2,'new','on_track','2026-10-29');`);
      const response = await app.request(`/api/v1/spine/goals/context${suffix}`, {
        headers: { "x-tenant-id": "tenant-a" },
      });
      expect(response.status).toBe(200);
      const body = (await response.json()) as { evaluations: Array<{ evaluation_id: string }> };
      expect(body.evaluations.map((row) => row.evaluation_id)).toEqual([
        "new-replayed-first",
        "old-replayed-later",
      ]);
    }
  );
});
