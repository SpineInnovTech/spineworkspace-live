/** Only model transport is synthetic; the Personal record owner is real local SQLite. */
export * from "../../../packages/cloudflare-adapters/src/index";
export const personalModelFixture = { answers:0, receivedOwnedNote:false };
export function createTenantModelGateway(){return{async *stream(input:{systemPrompt?:string}){personalModelFixture.answers++;personalModelFixture.receivedOwnedNote=input.systemPrompt?.includes("Finish my fixture reading plan")??false;yield{content:"Resume your fixture reading plan with the next chapter."};}};}
