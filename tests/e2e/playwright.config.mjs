// The behaviour suite (tests/e2e/INVENTORY.md lists every row). `npm run e2e` builds nothing: it serves the last
// `npm run build` with `astro preview` on a port of this checkout's own, or runs against E2E_BASE. targets.json is
// rewritten from dist/ before the specs are listed (they make one test per target). desktop is Chromium at
// 1440x900, phone WebKit as an iPhone 13. Wall-clock checks (tagged @timing: search-2, read-2) run in their own
// projects, the teardowns of the two above: Playwright starts them once both have finished, whatever their results,
// one test at a time a project, because 4 workers saturate the box's cores and a budget in ms then measures the box.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';
import { thisBox } from './browser.mjs';

if (!process.env.TEST_WORKER_INDEX) {
  execFileSync(process.execPath, [fileURLToPath(new URL('../../scripts/tools/element-usage.mjs', import.meta.url))],
    { stdio: ['ignore', 'ignore', 'inherit'] });
}

const base = process.env.E2E_BASE;
const TIMING = /@timing/;
// The desktop projects run on Playwright's pinned Chromium when the box has it, else on a Chromium the box does have
// (tests/e2e/browser.mjs: E2E_CHROMIUM first, then /opt/pw-browsers on cloud boxes, then Google Chrome on Windows
// or macOS), said once on stderr. The pick goes into E2E_CHROMIUM, so the workers and the specs that launch a
// Chromium of their own (home-7, landscape-6) get the same one. The phone projects are WebKit: no stand-in.
const box = thisBox();
if (box.chromium && !process.env.E2E_CHROMIUM) process.env.E2E_CHROMIUM = box.chromium.executablePath;
const say = !process.env.TEST_WORKER_INDEX && !process.env.E2E_BROWSER_SAID;   // the runner loads this file twice
process.env.E2E_BROWSER_SAID = '1';
if (say && box.chromium && box.chromium.why !== 'E2E_CHROMIUM') {
  console.error(`e2e: ${box.chromium.why}; the desktop projects run on ${box.chromium.executablePath} (set E2E_CHROMIUM to pick another)`);
}
if (say && box.webkit === false) {
  console.error("e2e: Playwright's WebKit is not on this box, so the phone projects cannot start: run `npm run e2e -- --project=desktop` and say the phone projects were not run, or `npx playwright install webkit`");
}
const CHROMIUM = process.env.E2E_CHROMIUM ? { executablePath: process.env.E2E_CHROMIUM } : {};
// Chromium's fake microphone, granted without a prompt, for Ask by voice (voice.spec.mjs); no other spec records.
const DESKTOP = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 },
  launchOptions: { ...CHROMIUM, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] } };
const PHONE = { ...devices['iPhone 13'] };
// Worktrees share a box, so each serves its own dist on a port taken from its path, never another's server.
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PORT = 4400 + (createHash('sha1').update(ROOT).digest().readUInt16BE(0) % 1000);

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.mjs',
  testIgnore: base ? [] : ['live.spec.mjs'],
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 4,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'report' }]],
  outputDir: 'results',
  use: {
    baseURL: base || `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: DESKTOP, grepInvert: TIMING, teardown: 'desktop-timing' },
    { name: 'phone', use: PHONE, grepInvert: TIMING, teardown: 'phone-timing' },
    { name: 'desktop-timing', use: DESKTOP, grep: TIMING, workers: 1 },
    { name: 'phone-timing', use: PHONE, grep: TIMING, workers: 1 },
  ],
  webServer: base ? undefined : {
    // --ignore-lock keeps it in the foreground: Astro 7 sends a preview it sees an agent start to the background.
    command: `npx astro preview --port ${PORT} --ignore-lock`,
    cwd: '../..',
    url: `http://localhost:${PORT}/version.json`,
    reuseExistingServer: false,
  },
});
