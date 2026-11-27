/**
 * Capture Workbench (apps/web) routes as self-contained HTML, for UX Pilot import with keepAsIs.
 *
 * Local dev server only, sample fixture data only: the same mocks as
 * apps/marketing/scripts/capture-launch-workbench.mjs. Never a live-data capture.
 *
 *   cd apps/web && npx next dev -p 5131 -H 127.0.0.1        # dev mode: the x-workbench-qa bypass is non-production only
 *   OUT=/tmp/ux ROUTES='["/workspace/home","/workspace/approvals"]' node scripts/design/capture-workbench-html.cjs
 *
 * Each route is rendered at 1440 px, its DOM kept as rendered (scripts, links and comments removed), and only the CSS
 * rules whose selectors match the page are inlined. Fonts map to Google Fonts (Inter, Fraunces, Atkinson Hyperlegible).
 * See docs/evidence/2026-11-26/continuation-prompt.md, section "UX Pilot".
 */
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require("@playwright/test"));
}
const fs = require("fs");
const path = require("path");

const origin = "http://127.0.0.1:5131";
const out = process.env.OUT;
const routes = JSON.parse(process.env.ROUTES);
fs.mkdirSync(out, { recursive: true });

const user = {
  id: "fixture-user",
  userId: "fixture-user",
  name: "Sample member",
  email: "review@example.test",
  tenantId: "tenant-acme",
  tenantName: "Sample workspace",
  roles: ["admin"],
  accessibleDomains: ["account-success"],
  workProfile: { role: "cs-manager", projectionId: "account-success" },
};
const profile = { profile_id: "fixture-profile", primary_category: "product", industry: "saas" };

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Fraunces:opsz,wght@9..144,100..900&family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">';
const FONT_VARS =
  "html{--font-inter:'Inter',ui-sans-serif,system-ui,sans-serif!important;" +
  "--font-display:'Fraunces',Georgia,serif!important;" +
  "--font-body:'Atkinson Hyperlegible',ui-sans-serif,system-ui,sans-serif!important}";

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1024 },
    colorScheme: "light",
    extraHTTPHeaders: { "x-workbench-qa": "true" },
  });
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    return route.fulfill({ status: 503, json: { error: "local_sample_only" } });
  });
  await context.route("**/api/**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/auth/me") return route.fulfill({ json: { user } });
    if (url.pathname === "/api/spine/organization/profile")
      return route.fulfill({ json: { profile } });
    if (url.pathname === "/api/onboarding/hydrate")
      return route.fulfill({
        json: { providers: [], projection: { status: "ready", records: 0 } },
      });
    return route.fulfill({ status: 503, json: { error: "unrelated_sample_unavailable" } });
  });

  const results = [];
  for (const route of routes) {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
    try {
      const resp = await page.goto(origin + route, { waitUntil: "networkidle", timeout: 180000 });
      await page.waitForTimeout(1500);
      const css = await page.evaluate(() => {
        const DYN =
          /::?(before|after|placeholder|selection|marker|backdrop|file-selector-button|-webkit-[a-z-]+|-moz-[a-z-]+)|:(hover|focus|focus-visible|focus-within|active|visited|target|open)\b/g;
        const matches = (sel) => {
          for (const part of sel.split(/,(?![^()]*\))/)) {
            const probe =
              part
                .replace(DYN, "")
                .replace(/:is\(\)|:where\(\)/g, "")
                .trim() || "*";
            try {
              if (document.querySelector(probe)) return true;
            } catch {
              return true;
            }
          }
          return false;
        };
        const walk = (rules) => {
          let text = "";
          for (const rule of rules) {
            if (rule instanceof CSSFontFaceRule) continue;
            if (rule instanceof CSSStyleRule) {
              if (rule.cssRules && rule.cssRules.length) {
                const inner = walk(rule.cssRules);
                if (matches(rule.selectorText))
                  text += `${rule.selectorText}{${rule.style.cssText}${inner}}`;
              } else if (matches(rule.selectorText)) text += rule.cssText;
            } else if (rule.cssRules) {
              const inner = walk(rule.cssRules);
              if (inner)
                text += rule.cssText.slice(0, rule.cssText.indexOf("{")) + "{" + inner + "}";
            } else text += rule.cssText; // @property, @layer statements, @keyframes, @import-free others
          }
          return text;
        };
        let out = "";
        for (const sheet of document.styleSheets) {
          try {
            out += walk(sheet.cssRules);
          } catch {}
        }
        return out;
      });
      const body = await page.evaluate(() => {
        const root = document.documentElement.cloneNode(true);
        root
          .querySelectorAll(
            "script, link, noscript, nextjs-portal, next-route-announcer, template, meta[name=next-size-adjust], style"
          )
          .forEach((n) => n.remove());
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT);
        const comments = [];
        while (walker.nextNode()) comments.push(walker.currentNode);
        comments.forEach((c) => c.remove());
        return { html: root.outerHTML, title: document.title, lang: root.getAttribute("lang") };
      });

      let html = body.html
        .replace(/>\s+</g, "><")
        .replace(/(src|href)="\/(?!\/)/g, '$1="https://app.spineworkspace.com/');
      const style = `<style>*,*::before,*::after{box-sizing:border-box}${FONT_VARS}\n${css}</style>`;
      html = html.replace(/<head>/, `<head><meta charset="utf-8">${FONTS}${style}`);
      html = "<!doctype html>" + html;

      const finalPath = new URL(page.url()).pathname;
      const file = path.join(
        out,
        (route === "/" ? "root" : route.slice(1).replace(/[\/\[\]]/g, "_")) + ".html"
      );
      fs.writeFileSync(file, html);
      results.push({
        route,
        finalPath,
        status: resp ? resp.status() : null,
        title: body.title,
        htmlKB: Math.round((html.length - style.length) / 1024),
        cssKB: Math.round(style.length / 1024),
        totalKB: Math.round(html.length / 1024),
        errors: errors.length,
        file,
      });
    } catch (e) {
      results.push({ route, error: String(e.message).slice(0, 200) });
    } finally {
      await page.close();
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(results, null, 2));
  for (const r of results) console.log(JSON.stringify(r));
})();
