import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createRequire} from "node:module";
const require=createRequire(new URL("../../../package.json",import.meta.url));
const {chromium,expect}=require("@playwright/test");
const app=process.env.FIXTURE_APP_ORIGIN,gateway=process.env.FIXTURE_GATEWAY_ORIGIN,output=process.env.FIXTURE_OUTPUT_DIRECTORY;
for(const origin of[app,gateway]){const url=new URL(origin);assert.equal(url.hostname,"127.0.0.1");assert.equal(url.protocol,"http:");}
const proof={fixture:true,scope:"Actual Platform Twin component/BFF, Gateway Personal/Twin adapters, retained context writer and Pipeline file-SQLite owner/readback. Session and model transport are synthetic. No production/provider proof.",cases:[],errors:[],externalRequests:[]};
async function control(command){const response=await fetch(gateway+"/fixture-personal-control",{headers:{authorization:"Bearer local-personal","content-type":"application/json"},...(command?{method:"POST",body:JSON.stringify(command)}:{})});assert.equal(response.status,200);return response.json();}
const browser=await chromium.launch({channel:"chrome",headless:true});let page;
try{
 const context=await browser.newContext({viewport:{width:1440,height:1100}});
 await context.route("**/*",route=>{if([app,gateway].includes(new URL(route.request().url()).origin))return route.continue();proof.externalRequests.push(route.request().url());return route.abort();});
 await context.addCookies([{name:"iw_session",value:"local-personal",url:app,httpOnly:true,sameSite:"Lax"}]);page=await context.newPage();page.on("pageerror",error=>proof.errors.push(error.message));
 const hydrated = () => page.waitForResponse(response => new URL(response.url()).pathname === "/api/v1/workspace-twin/signals", {timeout:60000});
 const initialHydration = hydrated();
 await page.goto(app+"/intelligence/twin",{waitUntil:"domcontentloaded",timeout:60000});
 await initialHydration;
 await page.getByRole("button",{name:"Personal continuity",exact:true}).click();await expect(page.getByRole("button",{name:"Personal continuity",exact:true})).toHaveAttribute("aria-pressed","true");
 await page.getByRole("button",{name:"Select Personal",exact:true}).click();
 await expect(page.getByText("Personal selected and independently confirmed.",{exact:false})).toBeVisible({timeout:30000});
 assert.equal((await control()).records.length,0);proof.cases.push("Actual Twin mount selects Personal through retained context writer and independent current-context readback");
 await page.getByRole("textbox",{name:"Note title",exact:true}).fill("My private fixture note");
 await page.getByRole("textbox",{name:"Your personal note",exact:true}).fill("Finish my fixture reading plan");
 await control({loseSave:true});await page.getByRole("button",{name:"Save my note",exact:true}).click();
 await expect(page.getByText("Personal continuity is unconfirmed.",{exact:false})).toBeVisible();assert.equal((await control()).records.length,1);
 await page.getByRole("button",{name:"Retry confirmation",exact:true}).click();
 await expect(page.getByText("Saved note independently confirmed.",{exact:false})).toBeVisible();let state=await control();assert.equal(state.records.length,1);assert.equal(state.commands.length,1);const original=state.records[0];
 proof.cases.push("Lost committed save response is recovered with same command and exact detail/list readback, without duplicate record");
 await control({restart:true});const reloadHydration=hydrated();await page.reload();await reloadHydration;await page.getByRole("button",{name:"Personal continuity",exact:true}).click();await expect(page.getByRole("button",{name:"Personal continuity",exact:true})).toHaveAttribute("aria-pressed","true");await page.getByRole("button",{name:"Refresh Personal notes",exact:true}).click();await page.getByRole("button",{name:"My private fixture note",exact:true}).click();
 await expect(page.getByText("Finish my fixture reading plan",{exact:true})).toBeVisible();await expect(page.getByText(original.thread_id,{exact:false})).toBeVisible();
 await page.getByRole("textbox",{name:"Continue with Twin",exact:true}).fill("Where should I resume?");await page.getByRole("button",{name:"Resume in Twin",exact:true}).click();
 await expect(page.getByText("Resume your fixture reading plan with the next chapter.",{exact:true})).toBeVisible({timeout:30000});state=await control();assert.equal(state.models.answers,1);assert.equal(state.models.receivedOwnedNote,true);assert.equal(state.records.length,1);assert.ok(state.calls.filter(c=>c.method==="GET"&&c.path.endsWith(original.id)).length>=4);
 proof.cases.push("File-SQLite restart and actual Console reload preserve human note/thread; Twin consumes exact owner note and leaves AI response unsaved");
 await page.screenshot({path:output+"/personal-continuity-resumed.png",fullPage:true});
 const downloadReady=page.waitForEvent("download");await page.getByRole("button",{name:"Export selected note",exact:true}).click();const download=await downloadReady;
 const exported=JSON.parse(readFileSync(await download.path(),"utf8"));assert.equal(exported.record.id,original.id);assert.equal(exported.record.content,original.content);assert.equal(exported.record.authorship,"human");assert.equal(exported.scope.principalId,"actor-a");assert.equal(JSON.stringify(exported).includes("next chapter"),false);
 proof.cases.push("Export independently rechecks the selected owned note and downloads only its human content and provenance");
 await page.getByRole("button",{name:"Forget selected note",exact:true}).click();await expect(page.getByRole("dialog",{name:"Confirm Personal deletion",exact:true})).toBeVisible();await page.getByRole("button",{name:"Cancel",exact:true}).click();assert.equal((await control()).commands.length,1);
 await page.getByRole("button",{name:"Forget selected note",exact:true}).click();await control({loseDelete:true});await page.getByRole("button",{name:"Confirm forget",exact:true}).click();
 await expect(page.getByText("Personal continuity is unconfirmed.",{exact:false})).toBeVisible();await expect(page.getByText("Finish my fixture reading plan",{exact:true})).toHaveCount(0);await page.getByRole("button",{name:"Retry confirmation",exact:true}).click();await expect(page.getByText("Deletion independently confirmed.",{exact:false})).toBeVisible();state=await control();assert.equal(state.commands.length,2);assert.equal(state.records[0].content,null);assert.equal(state.records[0].title,null);assert.ok(state.records[0].deleted_at);
 proof.cases.push("Cancel sends no deletion; lost committed DELETE recovers original command and independently verifies erased content/tombstone");
 await control({restart:true});const finalHydration=hydrated();await page.reload();await finalHydration;await page.getByRole("button",{name:"Personal continuity",exact:true}).click();await expect(page.getByRole("button",{name:"Personal continuity",exact:true})).toHaveAttribute("aria-pressed","true");await page.getByRole("button",{name:"Refresh Personal notes",exact:true}).click();await expect(page.getByRole("button",{name:"My private fixture note",exact:true})).toHaveCount(0);
 await control({revoked:true});await page.getByRole("button",{name:"Refresh Personal notes",exact:true}).click();await expect(page.getByText("Your current access cannot read Personal continuity.",{exact:false})).toBeVisible();
 proof.cases.push("Deleted note remains erased after restart; current membership revocation blocks the owner and removes actionable content");
 await page.screenshot({path:output+"/personal-continuity-revoked.png",fullPage:true});
 assert.equal(proof.errors.length,0);assert.equal(proof.externalRequests.length,0);writeFileSync(output+"/receipt.json",JSON.stringify({...proof,passed:true},null,2));console.log(JSON.stringify({passed:true,cases:proof.cases.length,output}));
}catch(error){writeFileSync(output+"/receipt.json",JSON.stringify({...proof,passed:false,error:String(error)},null,2));if(page)await page.screenshot({path:output+"/personal-continuity-failure.png",fullPage:true}).catch(()=>{});throw error;}
finally{await browser.close();}
