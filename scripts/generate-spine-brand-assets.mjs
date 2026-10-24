#!/usr/bin/env node
/** Reproduce social previews and replace old template icons from the brand SVG. */
import { readFileSync, writeFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { Buffer } from "node:buffer";
const root = new URL("../", import.meta.url);
const require = createRequire(realpathSync(new URL("apps/web/node_modules/next/package.json", root)));
const sharp = require("sharp");
const icon = readFileSync(new URL("packages/design-system/assets/spine-icon.svg", root));
const paths = icon.toString().match(/<g[\s\S]*?<\/g>/)?.[0].replace('transform="translate(0 42)"', 'transform="translate(456 174) scale(1.8)"');
if (!paths) throw new Error("Official brand paths are missing");
const social = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#F5F9FF"/>${paths}<text x="600" y="414" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="64" letter-spacing="-2" fill="#0A2540">SpineWorkspace</text></svg>`);
const socialPng = await sharp(social).png().toBuffer();
for (const app of ["web", "marketing", "docs", "portfolio"]) {
  writeFileSync(new URL(`apps/${app}/app/opengraph-image.png`, root), socialPng);
  writeFileSync(new URL(`apps/${app}/app/twitter-image.png`, root), socialPng);
  writeFileSync(new URL(`apps/${app}/app/opengraph-image.alt.txt`, root), "SpineWorkspace logo");
  writeFileSync(new URL(`apps/${app}/app/twitter-image.alt.txt`, root), "SpineWorkspace logo");
}
for (const app of ["web", "portfolio"]) {
  const base = `apps/${app}/public/`;
  writeFileSync(new URL(base + "icon.svg", root), icon);
  writeFileSync(new URL(base + "placeholder-logo.svg", root), icon);
  for (const [filename, size] of [["icon-light-32x32.png",32],["icon-dark-32x32.png",32],["apple-icon.png",180],["placeholder-logo.png",192]]) {
    writeFileSync(new URL(base + filename, root), await sharp(icon).resize(size,size).png().toBuffer());
  }
}
writeFileSync(new URL("apps/web/public/favicon.jpg", root), await sharp(icon).resize(256,256).jpeg({quality:95}).toBuffer());
console.log("Spine social previews and template icons generated from the official SVG.");
