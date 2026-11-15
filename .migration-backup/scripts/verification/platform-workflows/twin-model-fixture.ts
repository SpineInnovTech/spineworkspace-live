/** Only the model transport is synthetic; routing/policy/claim/readback owners run. */
export * from "../../../packages/cloudflare-adapters/src/index";
export const modelFixture = { answers: 0, proposals: 0, partial: false };
export function createTenantModelGateway() {
  return {
    async *stream() {
      modelFixture.answers++;
      yield { content: "Fixture answer grounded in the selected admitted record." };
      if (modelFixture.partial) throw new Error("fixture_partial_failure");
    },
    async generate() {
      modelFixture.proposals++;
      return {
        content:
          "Fixture proposal: inspect the evidence, review the next action and request approval separately.",
        model: "fixture-model",
        provider: "openrouter",
      };
    },
  };
}
