import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
it("retains all consumer environments' exhausted deliveries in their already-declared dead-letter queue", () => {
  const config = readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8");
  for (const environment of ["", "env.test.", "env.prod."]) {
    expect(config).toContain(`[${environment}triggers]\ncrons = ["*/5 * * * *"]`);
  }
  const blocks = [...config.matchAll(/\[\[((?:env\.(?:test|prod)\.)?)queues\.consumers\]\]([^[]+)/g)];
  expect(blocks).toHaveLength(9);
  for (const [, environment, block] of blocks) {
    const expected = environment === "env.test." ? "ops-dlq-test" : "ops-dlq";
    expect(block).toContain("max_retries = 3"); // first delivery + three retries reaches the application fourth-delivery cutoff
    expect(block).toContain(`dead_letter_queue = "${expected}"`);
    expect(config).toContain(`[[${environment}queues.producers]]\nqueue = "${expected}"\nbinding = "DLQ_QUEUE"`);
  }
});
