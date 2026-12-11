// tests/e2e/browser.mjs picks the Chromium the e2e desktop projects run on (HQ agent notes 101, 104, 272).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasWebkit, pickChromium, thisBox } from '../e2e/browser.mjs';

const BROWSERS = [{ name: 'chromium', revision: '1248' }, { name: 'chromium-headless-shell', revision: '1248' }, { name: 'webkit', revision: '2370' }];

/** A box made of a list of files and folders (paths as the platform writes them). */
function box({ platform = 'linux', env = {}, files = [], dirs = [] }) {
  const F = new Set(files), D = new Set(dirs);
  const sep = platform === 'win32' ? '\\' : '/';
  return {
    env, platform, home: platform === 'win32' ? 'C:\\Users\\u' : '/home/user', browsers: BROWSERS,
    kind: (p) => (F.has(p) ? 'file' : D.has(p) ? 'dir' : null),
    list: (d) => [...new Set([...F, ...D].filter((p) => p.startsWith(d + sep)).map((p) => p.slice(d.length + 1).split(sep)[0]))],
  };
}

test('E2E_CHROMIUM wins', () => {
  assert.deepEqual(pickChromium(box({ env: { E2E_CHROMIUM: '/x/chrome' } })), { executablePath: '/x/chrome', why: 'E2E_CHROMIUM' });
});

test("Playwright's own pinned build present: Playwright decides", () => {
  assert.equal(pickChromium(box({ dirs: ['/home/user/.cache/ms-playwright/chromium_headless_shell-1248'] })), null);
  assert.equal(pickChromium(box({ env: { PLAYWRIGHT_BROWSERS_PATH: '/opt/pw-browsers' }, dirs: ['/opt/pw-browsers/chromium_headless_shell-1248'] })), null);
});

test('cloud box: the literal /opt/pw-browsers/chromium the notes ran with', () => {
  const b = box({ env: { PLAYWRIGHT_BROWSERS_PATH: '/opt/pw-browsers' }, files: ['/opt/pw-browsers/chromium'] });
  assert.equal(pickChromium(b).executablePath, '/opt/pw-browsers/chromium');
});

test('cloud box: an older chromium-<rev> build is used when the pinned one is missing, newest first', () => {
  const b = box({ env: { PLAYWRIGHT_BROWSERS_PATH: '/opt/pw-browsers' }, dirs: ['/opt/pw-browsers/chromium-1243', '/opt/pw-browsers/chromium-1200'],
    files: ['/opt/pw-browsers/chromium-1243/chrome-linux/chrome', '/opt/pw-browsers/chromium-1200/chrome-linux/chrome'] });
  const got = pickChromium(b);
  assert.equal(got.executablePath, '/opt/pw-browsers/chromium-1243/chrome-linux/chrome');
  assert.match(got.why, /1248 is not on this box/);
});

test('/opt/pw-browsers is searched even when PLAYWRIGHT_BROWSERS_PATH is not set', () => {
  const b = box({ dirs: ['/opt/pw-browsers/chromium-1243'], files: ['/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'] });
  assert.equal(pickChromium(b).executablePath, '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');
});

test('Windows: an older Playwright build, else Google Chrome', () => {
  const root = 'C:\\Users\\u\\AppData\\Local\\ms-playwright';
  const older = box({ platform: 'win32', env: { LOCALAPPDATA: 'C:\\Users\\u\\AppData\\Local' }, dirs: [`${root}\\chromium-1243`], files: [`${root}\\chromium-1243\\chrome-win64\\chrome.exe`] });
  assert.equal(pickChromium(older).executablePath, `${root}\\chromium-1243\\chrome-win64\\chrome.exe`);
  const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const got = pickChromium(box({ platform: 'win32', env: { LOCALAPPDATA: 'C:\\Users\\u\\AppData\\Local', PROGRAMFILES: 'C:\\Program Files' }, files: [chrome] }));
  assert.equal(got.executablePath, chrome);
  assert.match(got.why, /Google Chrome/);
});

test('nothing on the box: Playwright decides (and says what to install)', () => {
  assert.equal(pickChromium(box({})), null);
  assert.equal(pickChromium(box({ env: { PLAYWRIGHT_BROWSERS_PATH: '0' } })), null);
});

test('WebKit for the phone projects is reported, never replaced', () => {
  assert.equal(hasWebkit(box({ env: { PLAYWRIGHT_BROWSERS_PATH: '/opt/pw-browsers' } })), false);
  assert.equal(hasWebkit(box({ env: { PLAYWRIGHT_BROWSERS_PATH: '/opt/pw-browsers' }, dirs: ['/opt/pw-browsers/webkit-2370'] })), true);
});

test('this machine: the answer is a file that exists, or null', () => {
  const { chromium } = thisBox();
  assert.ok(chromium === null || typeof chromium.executablePath === 'string');
});
