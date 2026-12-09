#!/usr/bin/env node
/**
 * Automated pre-export verification for the 9:16 SpineWorkspace social promo video.
 *
 * Checks:
 *   1. Static scene & asset import resolution across VideoTemplate.tsx and all 6 scenes
 *   2. TypeScript typecheck + Vite production build
 *   3. Headless Chromium 9:16 (1080x1920) playback across all 6 scenes:
 *      - Zero console errors, uncaught page exceptions, or 4xx/5xx asset requests
 *      - All images loaded cleanly (complete && naturalWidth > 0) and audio without error
 *      - Non-empty rendered content at each keyframe
 *      - Viewport containment (no unintended clipping of foreground cards/text)
 *      - Bounding-box overlap detection between independent foreground elements
 *
 * Run alongside validate-recording.sh before exporting:
 *   bash scripts/validate-recording.sh && node scripts/validate-frames.mjs
 */

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ARTIFACT_DIR = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(ARTIFACT_DIR, '..', '..');
const SRC_DIR = path.join(ARTIFACT_DIR, 'src');
const PUBLIC_DIR = path.join(ARTIFACT_DIR, 'public');
const DIST_DIR = path.join(ARTIFACT_DIR, 'dist', 'public');
const ATTACHED_ASSETS_DIR = path.join(WORKSPACE_ROOT, 'attached_assets');

const VIEWPORT = { width: 1080, height: 1920 };
const EXPECTED_SCENES = [
  { key: 'open', component: 'OpenScene', file: 'OpenScene.tsx', sampleOffsetsMs: [1400, 4100] },
  { key: 'sources', component: 'SourcesScene', file: 'SourcesScene.tsx', sampleOffsetsMs: [3200] },
  { key: 'context', component: 'ContextScene', file: 'ContextScene.tsx', sampleOffsetsMs: [4000] },
  { key: 'workbench', component: 'WorkbenchScene', file: 'WorkbenchScene.tsx', sampleOffsetsMs: [4800] },
  { key: 'runtime', component: 'RuntimeScene', file: 'RuntimeScene.tsx', sampleOffsetsMs: [4300] },
  { key: 'close', component: 'CloseScene', file: 'CloseScene.tsx', sampleOffsetsMs: [2700] },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

const failures = [];
function fail(section, message) {
  failures.push({ section, message });
  console.error(`  FAIL [${section}]: ${message}`);
}
function pass(message) {
  console.log(`  PASS: ${message}`);
}

function readArtifactEnv() {
  const tomlPath = path.join(ARTIFACT_DIR, '.replit-artifact', 'artifact.toml');
  let port = process.env.PORT || '21159';
  let basePath = process.env.BASE_PATH || '/spineworkspace-promo-vertical/';
  if (fs.existsSync(tomlPath)) {
    const raw = fs.readFileSync(tomlPath, 'utf8');
    const portMatch = raw.match(/^\s*PORT\s*=\s*"([^"]+)"/m);
    const baseMatch = raw.match(/^\s*BASE_PATH\s*=\s*"([^"]+)"/m);
    if (!process.env.PORT && portMatch) port = portMatch[1];
    if (!process.env.BASE_PATH && baseMatch) basePath = baseMatch[1];
  }
  if (!basePath.startsWith('/')) basePath = '/' + basePath;
  if (!basePath.endsWith('/')) basePath = basePath + '/';
  return { port, basePath };
}

function resolveImportPath(fromFile, specifier) {
  let base;
  if (specifier.startsWith('.')) {
    base = path.resolve(path.dirname(fromFile), specifier);
  } else if (specifier.startsWith('@/')) {
    base = path.resolve(SRC_DIR, specifier.slice(2));
  } else if (specifier.startsWith('@assets/')) {
    base = path.resolve(ATTACHED_ASSETS_DIR, specifier.slice('@assets/'.length));
  } else {
    return null; // external package
  }

  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    `${base}.mjs`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
    path.join(base, 'index.js'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) {
      return c;
    }
  }
  return false;
}

function validateStaticImports() {
  console.log('\n[1/3] Validating scene registrations and static imports...');
  const videoTemplatePath = path.join(SRC_DIR, 'components', 'video', 'VideoTemplate.tsx');
  if (!fs.existsSync(videoTemplatePath)) {
    fail('imports', 'VideoTemplate.tsx not found');
    return;
  }

  const templateSrc = fs.readFileSync(videoTemplatePath, 'utf8');
  for (const scene of EXPECTED_SCENES) {
    const sceneFile = path.join(SRC_DIR, 'components', 'video', 'scenes', scene.file);
    if (!fs.existsSync(sceneFile)) {
      fail('imports', `Missing scene file: src/components/video/scenes/${scene.file}`);
    }
    if (!templateSrc.includes(scene.component)) {
      fail('imports', `VideoTemplate.tsx does not reference ${scene.component}`);
    }
    if (!new RegExp(`\\b${scene.key}\\s*:`).test(templateSrc)) {
      fail('imports', `VideoTemplate.tsx is missing scene key "${scene.key}"`);
    }
  }

  const filesToScan = [
    videoTemplatePath,
    ...fs
      .readdirSync(path.join(SRC_DIR, 'components', 'video', 'scenes'))
      .filter((f) => /\.(ts|tsx)$/.test(f))
      .map((f) => path.join(SRC_DIR, 'components', 'video', 'scenes', f)),
  ];

  const importRe = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  const baseUrlAssetRe = /\$\{import\.meta\.env\.BASE_URL\}([^`'"]+)/g;
  let checkedImports = 0;

  for (const file of filesToScan) {
    const content = fs.readFileSync(file, 'utf8');
    const relFile = path.relative(ARTIFACT_DIR, file);
    for (const match of content.matchAll(importRe)) {
      const spec = match[1];
      const resolved = resolveImportPath(file, spec);
      if (resolved === false) {
        fail('imports', `Unresolved import "${spec}" in ${relFile}`);
      } else if (resolved) {
        checkedImports++;
      }
    }
    for (const match of content.matchAll(baseUrlAssetRe)) {
      const assetRel = match[1];
      const assetPath = path.join(PUBLIC_DIR, assetRel);
      if (!fs.existsSync(assetPath)) {
        fail('imports', `Missing public asset "${assetRel}" referenced in ${relFile}`);
      } else {
        checkedImports++;
      }
    }
  }

  if (failures.length === 0) {
    pass(`All 6 scenes registered and ${checkedImports} local/asset imports resolve cleanly`);
  }
}

function runTypecheckAndBuild(port, basePath) {
  console.log('\n[2/3] Running typecheck and Vite production build...');
  const env = { ...process.env, PORT: String(port), BASE_PATH: basePath };

  const tc = spawnSync('pnpm', ['--filter', '@workspace/spineworkspace-promo-vertical', 'run', 'typecheck'], {
    cwd: WORKSPACE_ROOT,
    env,
    encoding: 'utf8',
  });
  if (tc.status !== 0) {
    fail('typecheck', `TypeScript typecheck failed:\n${tc.stdout}\n${tc.stderr}`);
    return false;
  }
  pass('TypeScript typecheck passed');

  const build = spawnSync('pnpm', ['--filter', '@workspace/spineworkspace-promo-vertical', 'run', 'build'], {
    cwd: WORKSPACE_ROOT,
    env,
    encoding: 'utf8',
  });
  if (build.status !== 0) {
    fail('build', `Vite production build failed:\n${build.stdout}\n${build.stderr}`);
    return false;
  }
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    fail('build', 'dist/public/index.html was not generated');
    return false;
  }
  pass('Vite production build succeeded');
  return true;
}

function startStaticServer(basePath) {
  const httpErrors = [];
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    let relPath;
    if (urlPath === basePath || urlPath === basePath.slice(0, -1)) {
      relPath = 'index.html';
    } else if (urlPath.startsWith(basePath)) {
      relPath = decodeURIComponent(urlPath.slice(basePath.length)) || 'index.html';
    } else {
      httpErrors.push(`404 ${urlPath} (outside BASE_PATH ${basePath})`);
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const filePath = path.resolve(DIST_DIR, relPath);
    if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      httpErrors.push(`404 ${urlPath}`);
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, httpErrors });
    });
  });
}

function findChromium() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.CHROMIUM_PATH,
    '/repl/tools/bin/chromium',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  const which = spawnSync('which', ['chromium'], { encoding: 'utf8' });
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim();
  return null;
}

async function launchChromium(chromeBin) {
  const proc = spawn(
    chromeBin,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--autoplay-policy=no-user-gesture-required',
      `--window-size=${VIEWPORT.width},${VIEWPORT.height}`,
      '--remote-debugging-port=0',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for Chromium DevTools URL. stderr:\n${stderr}`));
    }, 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chromium exited early with code ${code}. stderr:\n${stderr}`));
    });
  });

  // Get the page target WebSocket URL
  const parsed = new URL(wsUrl);
  const targetsRes = await fetch(`http://${parsed.host}/json/list`);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!pageTarget) {
    throw new Error('Could not find Chromium page target');
  }

  return { proc, pageWsUrl: pageTarget.webSocketDebuggerUrl };
}

class CDPClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();

    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id !== undefined) {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          if (msg.error) entry.reject(new Error(`CDP error (${msg.error.code}): ${msg.error.message}`));
          else entry.resolve(msg.result);
        }
      } else if (msg.method) {
        const handlers = this.listeners.get(msg.method);
        if (handlers) {
          for (const h of handlers) h(msg.params);
        }
      }
    });
  }

  static async connect(wsUrl) {
    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', (e) => reject(new Error(`CDP WebSocket error: ${e.message || 'failed'}`)), { once: true });
    });
    return new CDPClient(ws);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, handler) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(handler);
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Page evaluation error: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * In-page inspection script run at each keyframe.
 * Checks:
 *  - Active scene key and non-empty visible content
 *  - Every <img> loaded cleanly (complete && naturalWidth > 0)
 *  - Every <audio> has no media error
 *  - Foreground element viewport containment
 *  - Pairwise bounding-box overlap between independent foreground elements
 */
const INSPECT_KEYFRAME_FN = `(() => {
  const canvas = document.querySelector('[data-video-aspect-ratio="9:16"]');
  if (!canvas) return { error: 'VideoCanvas [data-video-aspect-ratio="9:16"] not found' };

  const canvasRect = canvas.getBoundingClientRect();
  const sceneKey = canvas.getAttribute('data-scene-key') || 'unknown';

  // Find the active (non-exiting) scene root. During AnimatePresence sync transitions,
  // an exiting scene may briefly coexist with lower opacity; pick the newest direct child
  // motion container or the one with highest opacity.
  const directChildren = Array.from(canvas.children).filter((el) => el.tagName !== 'AUDIO');
  // Skip the first two decorative layers (grid div + persistent spine thread div)
  const sceneRoots = directChildren.slice(2);
  let activeRoot = sceneRoots[sceneRoots.length - 1] || canvas;
  if (sceneRoots.length > 1) {
    // Prefer the one with higher opacity
    activeRoot = sceneRoots.reduce((best, el) => {
      const oBest = parseFloat(getComputedStyle(best).opacity || '1');
      const oEl = parseFloat(getComputedStyle(el).opacity || '1');
      return oEl >= oBest ? el : best;
    }, sceneRoots[0]);
  }

  // 1. Check images
  const brokenImages = [];
  let imageCount = 0;
  for (const img of activeRoot.querySelectorAll('img')) {
    imageCount++;
    const rect = img.getBoundingClientRect();
    if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0 || rect.width === 0 || rect.height === 0) {
      brokenImages.push({
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt'),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
      });
    }
  }

  // 2. Check audio
  const audioErrors = [];
  for (const audio of document.querySelectorAll('audio')) {
    if (audio.error) {
      audioErrors.push({ src: audio.getAttribute('src'), code: audio.error.code });
    }
  }

  // 3. Collect foreground elements for overlap & containment checks
  // Helper: compute effective opacity walking up to canvas
  function effectiveOpacity(el) {
    let o = 1;
    let cur = el;
    while (cur && cur !== canvas) {
      const style = getComputedStyle(cur);
      if (style.display === 'none' || style.visibility === 'hidden') return 0;
      o *= parseFloat(style.opacity || '1');
      cur = cur.parentElement;
    }
    return o;
  }

  // Helper: check if an element has at least one visible (non-clipped) descendant or own visual box.
  // Handles <Rise> reveal wrappers where children start at y: 110% inside overflow: hidden.
  function isRevealed(el) {
    const clippedWrappers = Array.from(el.querySelectorAll('span')).filter(
      (s) => getComputedStyle(s).overflow === 'hidden' && s.children.length > 0,
    );
    if (clippedWrappers.length === 0) return true;
    for (const w of clippedWrappers) {
      const wr = w.getBoundingClientRect();
      for (const child of Array.from(w.children)) {
        const cr = child.getBoundingClientRect();
        const visW = Math.min(wr.right, cr.right) - Math.max(wr.left, cr.left);
        const visH = Math.min(wr.bottom, cr.bottom) - Math.max(wr.top, cr.top);
        if (visW > 2 && visH > 2 && effectiveOpacity(child) >= 0.08) return true;
      }
    }
    return false;
  }

  // Helper: describe an element concisely for error messages
  function describe(el) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'img') return 'img[' + (el.getAttribute('alt') || 'image') + ']';
    const text = (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim();
    if (text) return '"' + (text.length > 42 ? text.slice(0, 42) + '...' : text) + '"';
    return tag + (el.className ? '.' + String(el.className).trim().split(/\\s+/).join('.') : '');
  }

  // Collect atomic visual units inside activeRoot:
  // - .card elements (floating chips, source cards, context card, workbench card)
  // - <img> elements
  // - Absolutely positioned direct children of activeRoot that have visible text or borders
  //   (excluding full-bleed overlays like inset-0 wrappers and decorative background SVGs/lines)
  // - Leaf text blocks inside non-card containers (e.g., center headline wrapper in OpenScene)
  const units = [];
  const seen = new Set();

  function addUnit(el, kind) {
    if (seen.has(el)) return;
    const op = effectiveOpacity(el);
    if (op < 0.08) return;
    if (!isRevealed(el)) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    seen.add(el);
    units.push({
      el,
      kind,
      label: describe(el),
      opacity: Number(op.toFixed(2)),
      rect: {
        left: Math.round(r.left),
        top: Math.round(r.top),
        right: Math.round(r.right),
        bottom: Math.round(r.bottom),
        width: Math.round(r.width),
        height: Math.round(r.height),
      },
    });
  }

  // Cards and images first
  for (const card of activeRoot.querySelectorAll('.card')) {
    addUnit(card, 'card');
  }
  for (const img of activeRoot.querySelectorAll('img')) {
    addUnit(img, 'image');
  }

  // Direct children of activeRoot (and children of inset-0 flex wrappers)
  function collectStructuralUnits(container) {
    for (const child of Array.from(container.children)) {
      if (child.tagName === 'SVG' || child.tagName === 'svg') continue;
      if (seen.has(child)) continue;
      const r = child.getBoundingClientRect();
      // If it's a full-canvas centering wrapper (inset-0), descend into its children
      const isFullWrapper =
        Math.abs(r.width - canvasRect.width) < 10 &&
        Math.abs(r.height - canvasRect.height) < 10 &&
        !child.classList.contains('card');
      if (isFullWrapper) {
        collectStructuralUnits(child);
        continue;
      }
      // Skip thin decorative vertical/horizontal lines (e.g. timeline rail)
      if ((r.width <= 10 && r.height > 80) || (r.height <= 10 && r.width > 80)) {
        continue;
      }
      // Only add if it has visible text, an image, or a border/background
      const text = (child.innerText || '').trim();
      const style = getComputedStyle(child);
      const hasBg = style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent';
      if (text.length > 0 || hasBg) {
        addUnit(child, 'block');
      }
    }
  }
  collectStructuralUnits(activeRoot);

  // Also check absolutely positioned overlays inside cards (e.g. APPROVED stamp in WorkbenchScene)
  // against their sibling text blocks inside the same parent.
  const intraCardOverlaps = [];
  for (const card of activeRoot.querySelectorAll('.card')) {
    const absOverlays = Array.from(card.querySelectorAll('*')).filter((el) => {
      const st = getComputedStyle(el);
      return st.position === 'absolute' && effectiveOpacity(el) >= 0.08;
    });
    for (const overlay of absOverlays) {
      const parent = overlay.parentElement;
      if (!parent) continue;
      const oRect = overlay.getBoundingClientRect();
      if (oRect.width < 4 || oRect.height < 4) continue;
      for (const sibling of Array.from(parent.children)) {
        if (sibling === overlay || sibling.contains(overlay) || overlay.contains(sibling)) continue;
        if (effectiveOpacity(sibling) < 0.08) continue;
        const sRect = sibling.getBoundingClientRect();
        if (sRect.width < 4 || sRect.height < 4) continue;
        const ovW = Math.min(oRect.right, sRect.right) - Math.max(oRect.left, sRect.left);
        const ovH = Math.min(oRect.bottom, sRect.bottom) - Math.max(oRect.top, sRect.top);
        if (ovW > 4 && ovH > 4) {
          intraCardOverlaps.push({
            a: describe(overlay),
            b: describe(sibling),
            overlapPx: { width: Math.round(ovW), height: Math.round(ovH) },
          });
        }
      }
    }
  }

  // 4. Pairwise overlap detection among independent top-level units
  const overlaps = [];
  for (let i = 0; i < units.length; i++) {
    for (let j = i + 1; j < units.length; j++) {
      const A = units[i];
      const B = units[j];
      // Never flag ancestor/descendant relationships
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const ovW = Math.min(A.rect.right, B.rect.right) - Math.max(A.rect.left, B.rect.left);
      const ovH = Math.min(A.rect.bottom, B.rect.bottom) - Math.max(A.rect.top, B.rect.top);
      if (ovW > 2 && ovH > 2) {
        overlaps.push({
          a: A.label,
          b: B.label,
          aRect: A.rect,
          bRect: B.rect,
          overlapPx: { width: Math.round(ovW), height: Math.round(ovH) },
        });
      }
    }
  }

  // 5. Viewport containment check (2px tolerance for subpixel rounding / slight rotation)
  const outOfBounds = [];
  for (const u of units) {
    if (
      u.rect.left < canvasRect.left - 4 ||
      u.rect.top < canvasRect.top - 4 ||
      u.rect.right > canvasRect.right + 4 ||
      u.rect.bottom > canvasRect.bottom + 4
    ) {
      outOfBounds.push({
        label: u.label,
        rect: u.rect,
        canvas: { width: Math.round(canvasRect.width), height: Math.round(canvasRect.height) },
      });
    }
  }

  return {
    sceneKey,
    mounted: Boolean(window.__replitVideoPlayerMounted),
    totalDurationMs: window.__replitVideoTotalDurationMs || 0,
    unitCount: units.length,
    imageCount,
    brokenImages,
    audioErrors,
    overlaps,
    intraCardOverlaps,
    outOfBounds,
    units: units.map((u) => ({ kind: u.kind, label: u.label, rect: u.rect, opacity: u.opacity })),
  };
})()`;

async function waitForScene(cdp, expectedKey, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const key = await cdp.evaluate(
      `document.querySelector('[data-video-aspect-ratio="9:16"]')?.getAttribute('data-scene-key') || null`,
    );
    if (key === expectedKey) return true;
    await sleep(80);
  }
  return false;
}

async function runBrowserChecks(basePath) {
  console.log('\n[3/3] Running headless Chromium 9:16 keyframe verification across all 6 scenes...');
  const chromeBin = findChromium();
  if (!chromeBin) {
    fail('browser', 'Chromium binary not found. Set CHROME_PATH or install chromium.');
    return;
  }

  const { server, port, httpErrors } = await startStaticServer(basePath);
  let proc = null;
  let cdp = null;

  const consoleErrors = [];
  const pageExceptions = [];
  const networkFailures = [];

  try {
    const launched = await launchChromium(chromeBin);
    proc = launched.proc;
    cdp = await CDPClient.connect(launched.pageWsUrl);

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: VIEWPORT.width,
      height: VIEWPORT.height,
      deviceScaleFactor: 1,
      mobile: false,
    });

    cdp.on('Runtime.exceptionThrown', (params) => {
      const desc = params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'Unknown exception';
      pageExceptions.push(desc);
    });

    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        const msg = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        consoleErrors.push(msg);
      }
    });

    cdp.on('Network.loadingFailed', (params) => {
      // Ignore canceled media range requests during normal audio buffering
      if (params.canceled) return;
      networkFailures.push(`${params.errorText} (${params.type})`);
    });

    cdp.on('Network.responseReceived', (params) => {
      if (params.response.status >= 400) {
        networkFailures.push(`HTTP ${params.response.status} ${params.response.url}`);
      }
    });

    const url = `http://127.0.0.1:${port}${basePath}`;
    await cdp.send('Page.navigate', { url });

    // Wait for player to mount
    const mountDeadline = Date.now() + 10000;
    let mounted = false;
    while (Date.now() < mountDeadline) {
      mounted = await cdp.evaluate(`Boolean(window.__replitVideoPlayerMounted)`);
      if (mounted) break;
      await sleep(100);
    }
    if (!mounted) {
      fail('browser', 'Video player did not mount (window.__replitVideoPlayerMounted !== true)');
      return;
    }

    for (const scene of EXPECTED_SCENES) {
      const appeared = await waitForScene(cdp, scene.key, 12000);
      if (!appeared) {
        fail(scene.key, `Scene "${scene.key}" (${scene.component}) did not appear within timeout`);
        continue;
      }

      const sceneEnteredAt = Date.now();
      for (const offsetMs of scene.sampleOffsetsMs) {
        const waitMs = Math.max(0, offsetMs - (Date.now() - sceneEnteredAt));
        if (waitMs > 0) await sleep(waitMs);

        const report = await cdp.evaluate(INSPECT_KEYFRAME_FN);
        if (report.error) {
          fail(scene.key, report.error);
          continue;
        }
        if (report.sceneKey !== scene.key) {
          fail(scene.key, `Expected scene "${scene.key}" at +${offsetMs}ms, but found "${report.sceneKey}"`);
          continue;
        }
        if (report.unitCount === 0) {
          fail(scene.key, `Empty frame at +${offsetMs}ms (0 visible foreground units)`);
        }
        for (const img of report.brokenImages) {
          fail(scene.key, `Broken image at +${offsetMs}ms: src=${img.src} alt=${img.alt}`);
        }
        for (const audioErr of report.audioErrors) {
          fail(scene.key, `Audio error at +${offsetMs}ms: src=${audioErr.src} code=${audioErr.code}`);
        }
        for (const ov of report.overlaps) {
          fail(
            scene.key,
            `Overlap at +${offsetMs}ms: ${ov.a} overlaps ${ov.b} by ${ov.overlapPx.width}x${ov.overlapPx.height}px`,
          );
        }
        for (const ov of report.intraCardOverlaps) {
          fail(
            scene.key,
            `Intra-card overlap at +${offsetMs}ms: ${ov.a} overlaps ${ov.b} by ${ov.overlapPx.width}x${ov.overlapPx.height}px`,
          );
        }
        for (const oob of report.outOfBounds) {
          fail(
            scene.key,
            `Out-of-bounds at +${offsetMs}ms: ${oob.label} rect=(${oob.rect.left},${oob.rect.top},${oob.rect.right},${oob.rect.bottom}) outside ${oob.canvas.width}x${oob.canvas.height}`,
          );
        }

        const hasIssues =
          report.unitCount === 0 ||
          report.brokenImages.length > 0 ||
          report.audioErrors.length > 0 ||
          report.overlaps.length > 0 ||
          report.intraCardOverlaps.length > 0 ||
          report.outOfBounds.length > 0;

        if (!hasIssues) {
          pass(
            `${scene.component} (+${offsetMs}ms): ${report.unitCount} visible units, ${report.imageCount} image(s), 0 overlaps, 0 out-of-bounds`,
          );
        }
      }
    }

    for (const err of httpErrors) fail('http', err);
    for (const err of networkFailures) fail('network', err);
    for (const err of consoleErrors) fail('console', err);
    for (const err of pageExceptions) fail('runtime', err);

    if (
      httpErrors.length === 0 &&
      networkFailures.length === 0 &&
      consoleErrors.length === 0 &&
      pageExceptions.length === 0
    ) {
      pass('Zero console errors, runtime exceptions, or failed asset requests across full 30s playback');
    }
  } finally {
    if (cdp) cdp.close();
    if (proc && !proc.killed) {
      proc.kill('SIGTERM');
      await sleep(200);
      if (!proc.killed) proc.kill('SIGKILL');
    }
    await new Promise((resolve) => server.close(resolve));
  }
}

async function main() {
  console.log('=== SpineWorkspace 9:16 Promo Video Pre-Export Verification ===');
  const { port, basePath } = readArtifactEnv();

  validateStaticImports();
  const buildOk = runTypecheckAndBuild(port, basePath);
  if (buildOk) {
    await runBrowserChecks(basePath);
  }

  console.log('\n=== Verification Summary ===');
  if (failures.length > 0) {
    console.error(`FAILED with ${failures.length} issue(s).`);
    process.exit(1);
  }
  console.log('ALL CHECKS PASSED across all 6 scenes.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Verification script crashed:', err);
  process.exit(1);
});
