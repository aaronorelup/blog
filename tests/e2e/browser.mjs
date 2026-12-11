// Which Chromium the e2e desktop projects run on (HQ agent notes 101, 104, 272: on cloud boxes every spec died at
// launch because this Playwright pins a Chromium build the box does not have, and the fix had to be found by hand).
// Order: E2E_CHROMIUM if set; else Playwright's own pinned build when it is installed (null: Playwright decides);
// else a Chromium the box already has (PLAYWRIGHT_BROWSERS_PATH, /opt/pw-browsers: a `chromium` file or folder,
// then the newest chromium-<rev> or chromium_headless_shell-<rev>); else Google Chrome installed on Windows or macOS.
// pickChromium is pure (every file system read is passed in) so tests/unit/e2e-browser.test.mjs can try any box.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import path from 'node:path';

const LINUX = [['chrome-linux64', 'chrome'], ['chrome-linux', 'chrome'],
  ['chrome-headless-shell-linux64', 'chrome-headless-shell'], ['chrome-linux', 'headless_shell']];
const WIN = [['chrome-win64', 'chrome.exe'], ['chrome-win', 'chrome.exe'],
  ['chrome-headless-shell-win64', 'chrome-headless-shell.exe'], ['chrome-win', 'headless_shell.exe']];

/** The folder Playwright keeps its browsers in on this platform (null: inside node_modules, Playwright knows). */
export function browsersRoot({ env, platform, home }) {
  const set = env.PLAYWRIGHT_BROWSERS_PATH;
  if (set === '0') return null;
  if (set) return set;
  if (platform === 'win32') return path.win32.join(env.LOCALAPPDATA || path.win32.join(home, 'AppData', 'Local'), 'ms-playwright');
  if (platform === 'darwin') return path.posix.join(home, 'Library', 'Caches', 'ms-playwright');
  return path.posix.join(env.XDG_CACHE_HOME || path.posix.join(home, '.cache'), 'ms-playwright');
}

/**
 * @param {object} o
 * @param {Record<string, string|undefined>} o.env
 * @param {string} o.platform   process.platform
 * @param {string} o.home
 * @param {{ name: string, revision: string }[]} o.browsers   playwright-core/browsers.json "browsers"
 * @param {(p: string) => 'file'|'dir'|null} o.kind   what is at a path
 * @param {(p: string) => string[]} o.list   the names in a folder ([] when there is none)
 * @returns {{ executablePath: string, why: string } | null}
 */
export function pickChromium({ env, platform, home, browsers, kind, list }) {
  if (env.E2E_CHROMIUM) return { executablePath: env.E2E_CHROMIUM, why: 'E2E_CHROMIUM' };
  const P = platform === 'win32' ? path.win32 : path.posix;
  const root = browsersRoot({ env, platform, home });
  if (root === null) return null;
  const rev = (name) => browsers.find((b) => b.name === name)?.revision;
  const shell = rev('chromium-headless-shell'), full = rev('chromium');
  if ((shell && kind(P.join(root, `chromium_headless_shell-${shell}`)) === 'dir')
    || (!shell && full && kind(P.join(root, `chromium-${full}`)) === 'dir')) return null;
  const layouts = platform === 'win32' ? WIN : LINUX;
  const inside = (dir) => {
    for (const [sub, exe] of layouts) {
      const p = P.join(dir, sub, exe);
      if (kind(p) === 'file') return p;
    }
    return null;
  };
  const roots = [...new Set([root, ...(platform === 'win32' || platform === 'darwin' ? [] : ['/opt/pw-browsers'])])];
  for (const r of roots) {
    const plain = P.join(r, 'chromium');
    const k = kind(plain);
    const found = k === 'file' ? plain : k === 'dir' ? inside(plain) : null;
    if (found) return { executablePath: found, why: `Playwright's Chromium ${shell || full} is not on this box` };
    const builds = list(r).map((n) => /^chromium(?:_headless_shell)?-(\d+)$/.exec(n)).filter(Boolean)
      .sort((a, b) => Number(b[1]) - Number(a[1]) || (a[0].includes('headless') ? 1 : -1));
    for (const m of builds) {
      const exe = inside(P.join(r, m[0]));
      if (exe) return { executablePath: exe, why: `Playwright's Chromium ${shell || full} is not on this box` };
    }
  }
  const chrome = platform === 'win32'
    ? [P.join(env.PROGRAMFILES || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      P.join(env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      ...(env.LOCALAPPDATA ? [P.join(env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe')] : [])]
    : platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] : [];
  for (const c of chrome) {
    if (kind(c) === 'file') return { executablePath: c, why: `Playwright's Chromium ${shell || full} is not on this machine; using Google Chrome` };
  }
  return null;
}

/** Is Playwright's pinned WebKit (the phone projects) installed? null when it cannot tell. */
export function hasWebkit({ env, platform, home, browsers, kind }) {
  const root = browsersRoot({ env, platform, home });
  const r = browsers.find((b) => b.name === 'webkit')?.revision;
  if (root === null || !r) return null;
  return kind((platform === 'win32' ? path.win32 : path.posix).join(root, `webkit-${r}`)) === 'dir';
}

/** The same questions asked of this machine's real file system. */
export function thisBox() {
  const require = createRequire(import.meta.url);
  let browsers = [];
  try {   // browsers.json is not in playwright-core's exports: read it beside its package.json
    const dir = path.dirname(require.resolve('playwright-core/package.json'));
    browsers = JSON.parse(readFileSync(path.join(dir, 'browsers.json'), 'utf8')).browsers;
  } catch { /* no playwright-core here: Playwright decides */ }
  const kind = (p) => { try { const s = statSync(p); return s.isFile() ? 'file' : s.isDirectory() ? 'dir' : null; } catch { return null; } };
  const list = (d) => { try { return existsSync(d) ? readdirSync(d) : []; } catch { return []; } };
  const box = { env: process.env, platform: process.platform, home: homedir(), browsers, kind, list };
  return { chromium: browsers.length ? pickChromium(box) : (process.env.E2E_CHROMIUM ? { executablePath: process.env.E2E_CHROMIUM, why: 'E2E_CHROMIUM' } : null),
    webkit: browsers.length ? hasWebkit(box) : null };
}
