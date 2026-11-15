// @vitest-environment jsdom
import { act, createElement, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ConnectionRegistryTable, LifecycleKey, ReadStamp } from "./connection-lifecycle";
let root: Root; let container: HTMLDivElement;
beforeEach(()=>{vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);container=document.createElement("div");document.body.append(container);root=createRoot(container)});
afterEach(async()=>{await act(async()=>root.unmount());container.remove();vi.unstubAllGlobals()});
async function show(node:ReactElement){await act(async()=>root.render(node))}
it("keeps authorization and lifecycle facts separate", async()=>{
 await show(createElement(ConnectionRegistryTable,{rows:[{id:"conn-1",href:"/integrate/connections/conn-1",tone:"success",cells:{connection:"Finance HubSpot",provider:"hubspot",authorization:"active",connected:"yes",ingestible:"no",executable:"unknown",persistent:""}}]}));
 expect([...container.querySelectorAll("tbody td")].slice(0,5).map(cell=>cell.textContent)).toEqual(["Active","Confirmed","Not enabled","Not verified","Not verified"]);
 expect(container.querySelector("a")?.getAttribute("href")).toBe("/integrate/connections/conn-1");
});
it("shows stale and missing read times truthfully",async()=>{const now=Date.parse("2026-10-25T12:00:00Z");await show(createElement(ReadStamp,{asOf:"2026-10-25T11:50:00Z",source:"gateway",now}));expect(container.textContent).toContain("Stale");await show(createElement(ReadStamp,{now}));expect(container.textContent).toContain("Read time not reported")});
it("names all seven lifecycle stages in order",async()=>{await show(createElement(LifecycleKey));expect([...container.querySelectorAll("[data-lifecycle-stage]")].map(n=>n.getAttribute("data-lifecycle-stage"))).toEqual(["catalog","configured","authorized","connected","healthy","executable","verified"])});
