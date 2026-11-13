// Actual Personal Gateway adapter, Pipeline SQLite writer/readback, context writer,
// Intelligence policy and Twin owner. Only session/model transport are synthetic.
import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {personalContinuityFixture} from "../../../services/pipeline/test/personal-continuity-fixture";
import {handlePersonalContinuity} from "../../../services/pipeline/src/personal-continuity";
import {handlePersonalContinuityGateway} from "../../../services/gateway/src/personal-continuity";
import {upsertActiveContext,ActiveContextEventSchema} from "../../../services/mcp-connector/src/active-context";
import {handleWorkspaceTwinOperation as gatewayTwin} from "../../../services/gateway/src/intelligence-console";
import {handleWorkspaceTwinOperation as ownerTwin} from "../../../services/intelligence/src/console/workspace-twin";
import {changeIntelligenceControl} from "../../../services/intelligence/src/console/workspace-policy";
import {DEFAULT_WORKSPACE_INTELLIGENCE_POLICY} from "@spineworkspace/contracts";
import {personalModelFixture} from "./personal-continuity-model-fixture";
const origin=new URL(process.env.FIXTURE_GATEWAY_ORIGIN!);
if(origin.hostname!=="127.0.0.1"||origin.protocol!=="http:")throw new Error("Loopback only");
const fixture=personalContinuityFixture(pathToFileURL(process.env.FIXTURE_REPO_ROOT+"/services/pipeline/migrations/0019_personal_continuity.sql"));
fixture.sql.exec(readFileSync(process.env.FIXTURE_REPO_ROOT+"/services/intelligence/migrations/0005_workspace_intelligence_console.sql","utf8"));
const scope={tenantId:"tenant-a",workspaceId:"workspace-a",actorId:"actor-a",membershipRole:"member",productSessionVerified:true};
const policy=structuredClone(DEFAULT_WORKSPACE_INTELLIGENCE_POLICY);policy.routing.enabled=true;
await changeIntelligenceControl(fixture.db,{tenantId:scope.tenantId,workspaceId:scope.workspaceId,principalId:scope.actorId,role:"owner"},{revision:0,requestKey:"fixture-activation",policy});
const catalog={openrouter:{id:"openrouter",name:"Fixture",env:["OPENROUTER_API_KEY"],npm:"@openrouter/ai-sdk-provider",api:"https://provider.fixture/v1",models:{"fixture-model":{id:"fixture-model",name:"Fixture model",tool_call:true,limit:{context:128000,output:4096},cost:{input:0,output:0}}}}};
globalThis.fetch=async input=>{if(String(input)==="https://catalog.fixture/models")return Response.json(catalog);throw new Error("fixture_external_request_denied");};
let loseSave=false,loseDelete=false,failReadback=false;const calls:Array<{path:string;method:string}>=[];
const pipeline={fetch:async(request:Request)=>{calls.push({path:new URL(request.url).pathname,method:request.method});if(failReadback&&request.method==="GET")return Response.json({}, {status:503});const response=await handlePersonalContinuity(request,{CACHE_DB:fixture.db,SERVICE_SECRET:"fixture-owner"});if(response.ok&&(request.method==="POST"&&loseSave||request.method==="DELETE"&&loseDelete)){loseSave=false;loseDelete=false;throw new Error("fixture_lost_ack");}return response;}};
const runtime={DB:fixture.db,SERVICE_SECRET:"fixture-owner",MODELS_DEV_CATALOG_URL:"https://catalog.fixture/models",OPENROUTER_API_KEY:"fixture-model-only",PIPELINE:pipeline};
const deps={DB:fixture.db,pipeline,serviceSecret:"fixture-owner",gatewayConnectorSecret:"fixture-context",mcpConnector:{fetch:async(request:Request)=>{
 if(request.headers.get("x-iw-gateway-auth")!=="fixture-context"||request.headers.get("cf-worker")!=="spineworkspace-gateway")return Response.json({}, {status:403});
 const body=await request.json() as {event:unknown};const event=ActiveContextEventSchema.parse(body.event);
 const member=fixture.sql.prepare("SELECT status FROM tenant_users WHERE principal_id=? AND tenant_id=?").get(request.headers.get("x-user-id")!,request.headers.get("x-tenant-id")!);if(member?.status!=="active")return Response.json({}, {status:403});
 const activeContext=await upsertActiveContext(fixture.db,{tenantId:request.headers.get("x-tenant-id")!,userId:request.headers.get("x-user-id")!,role:"member"},event);return Response.json({activeContext},{status:202});
}}};
const server=createServer(async(req,res)=>{
 const reply=(status:number,value:unknown)=>{res.writeHead(status,{"content-type":"application/json"});res.end(JSON.stringify(value));};
 try{
  const url=new URL(req.url!,origin);if(url.pathname==="/fixture-ready")return reply(200,{fixture:true});
  if(url.pathname==="/auth/session-bridge" || url.pathname==="/api/auth/session") {
   const cookie=(req.headers.cookie||"").split(";").some(value=>value.trim()==="iw_session=local-personal");
   const member=fixture.sql.prepare("SELECT 1 FROM tenant_users m JOIN tenants t ON t.id=m.tenant_id JOIN workspaces w ON w.tenant_id=t.id WHERE m.tenant_id=? AND m.principal_id=? AND w.id=? AND m.status='active' AND t.status='active'").get(scope.tenantId,scope.actorId,scope.workspaceId);
   if(!cookie||!member)return reply(401,{authenticated:false});
   if(url.pathname==="/api/auth/session")return reply(200,{authenticated:true,userId:scope.actorId,tenantId:scope.tenantId,workspaceId:scope.workspaceId,expiresAt:Math.floor(Date.now()/1000)+1200});
   const parentOrigin=new URL(process.env.FIXTURE_APP_ORIGIN!);if(parentOrigin.hostname!=="127.0.0.1"||parentOrigin.protocol!=="http:")throw new Error("Loopback only");
   res.writeHead(200,{"content-type":"text/html","cache-control":"no-store"});
   res.end(`<!doctype html><title>Fixture session owner</title><script>
    const parentOrigin=${JSON.stringify(parentOrigin.origin)};
    window.addEventListener('message',async event=>{
     const request=event.data;
     if(event.source!==window.parent||event.origin!==parentOrigin||!request||request.type!=='spine:session-request:v1'||typeof request.id!=='string'||!request.scope)return;
     if(request.action==='cancel')return;
     let status='unavailable',expiresAt;
     try{const response=await fetch('/api/auth/session',{credentials:'same-origin',cache:'no-store'});const current=await response.json();
      if(!response.ok||!current.authenticated||['userId','tenantId','workspaceId'].some(key=>current[key]!==request.scope[key]))status='sign-in-required';
      else if(request.action==='status'){status='current';expiresAt=current.expiresAt;}
     }catch{}
     window.parent.postMessage({type:'spine:session-response:v1',id:request.id,scope:request.scope,status,...(expiresAt?{expiresAt}:{})},parentOrigin);
    });
   </script>`);return;
  }
  if(req.headers.authorization!=="Bearer local-personal")return reply(401,{});
  if(url.pathname==="/api/v1/workbench/actor")return reply(200,{actor_id:scope.actorId,tenant_id:scope.tenantId,workspace_id:scope.workspaceId,roles:["member"]});
  const chunks:Uint8Array[]=[];for await(const chunk of req)chunks.push(chunk);const body=Buffer.concat(chunks).toString();
  if(url.pathname==="/fixture-personal-control"){
   if(req.method==="POST"){
    const command=JSON.parse(body||"{}");if(typeof command.loseSave==="boolean")loseSave=command.loseSave;if(typeof command.loseDelete==="boolean")loseDelete=command.loseDelete;if(typeof command.failReadback==="boolean")failReadback=command.failReadback;
    if(command.restart===true)fixture.restart();if(typeof command.revoked==="boolean")fixture.sql.prepare("UPDATE tenant_users SET status=? WHERE principal_id='actor-a'").run(command.revoked?"revoked":"active");
   }
   return reply(200,{fixture:true,records:fixture.sql.prepare("SELECT id,thread_id,deleted_at,title,content FROM personal_memory_records").all(),commands:fixture.sql.prepare("SELECT id,record_id,operation FROM personal_memory_commands").all(),models:personalModelFixture,calls});
  }
  const headers=new Headers();for(const[key,value]of Object.entries(req.headers))if(typeof value==="string")headers.set(key,value);
  const request=new Request(url,{method:req.method,headers,body:body||undefined});let response:Response;
  if(url.pathname.startsWith("/api/v1/personal-continuity"))response=await handlePersonalContinuityGateway(request,scope,deps);
  else if(url.pathname.startsWith("/api/v1/cognitive/twin/"))response=await gatewayTwin(request,scope,{DB:fixture.db,serviceSecret:"fixture-owner",intelligence:{fetch:async request=>ownerTwin(request,runtime)}});
  else return reply(404,{});
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());
 }catch{reply(500,{error:"fixture_failure"});}
});
server.listen(Number(origin.port),"127.0.0.1");process.once("SIGTERM",()=>server.close(()=>{fixture.close();process.exit(0);}));
