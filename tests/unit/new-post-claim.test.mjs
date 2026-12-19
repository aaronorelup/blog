// npm run new-post claims its id on origin/main (scripts/tools/claim-id.mjs), tried on a throwaway origin: a bare
// repo in a temporary folder with two clones, never this repo's origin. Two sessions that run it at once, neither
// having pushed a post, get two ids; neither checkout's HEAD moves; offline it still makes the post and says the id
// is not claimed.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
// No system or user git config (GIT_CONFIG_GLOBAL is set to an empty file below): a box's own settings (hooks, a
// default branch, autocrlf) can't change the result.
const ENV = { ...process.env, GIT_AUTHOR_NAME: 'test', GIT_AUTHOR_EMAIL: 'test@example.com', GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com', GIT_CONFIG_NOSYSTEM: '1', NEW_POST_NO_CLAIM: '',
  // One identity and one clock for both sessions, as two sessions on one box in the same second: their claim commits
  // must still differ, or the second push is a no-op that "succeeds" and both take the same id (CI, 11 Dec 2026).
  GIT_AUTHOR_DATE: '2026-12-11T00:00:00Z', GIT_COMMITTER_DATE: '2026-12-11T00:00:00Z' };
const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, env: ENV, encoding: 'utf8' });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const run = (cwd, title) => new Promise((resolve) => {
  const p = spawn(process.execPath, ['scripts/tools/new-post.mjs', title], { cwd, env: ENV });
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('close', (status) => resolve({ status, out }));
});
const idOf = (clone, slug) => matter(fs.readFileSync(path.join(clone, 'src/content/posts', `${slug}.md`), 'utf8')).data.id;
const link = (clone) => fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(clone, 'node_modules'),
  process.platform === 'win32' ? 'junction' : 'dir');

test('two sessions drafting at once get two ids, claimed on main; offline it says the id is not claimed', async (t) => {
  if (spawnSync('git', ['--version']).status !== 0) return t.skip('no git');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'new-post-claim-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  ENV.GIT_CONFIG_GLOBAL = path.join(root, 'gitconfig');
  fs.writeFileSync(ENV.GIT_CONFIG_GLOBAL, '');
  const origin = path.join(root, 'origin.git');
  const seed = path.join(root, 'seed');
  git(root, 'init', '-q', '--bare', origin);
  git(root, 'init', '-q', seed);
  for (const rel of ['scripts/tools/new-post.mjs', 'scripts/tools/claim-id.mjs', 'src/data/taxonomy.js']) {
    fs.mkdirSync(path.dirname(path.join(seed, rel)), { recursive: true });
    fs.copyFileSync(path.join(REPO, rel), path.join(seed, rel));
  }
  // Keep the seed independent of the live ledger. Its highest post is AO-007.
  const priorClaim = 'AO-006 2026-12-10';
  fs.writeFileSync(path.join(seed, 'scripts/tools/claimed-ids.txt'), priorClaim + '\n');
  fs.writeFileSync(path.join(seed, 'package.json'), '{ "type": "module" }\n');
  fs.writeFileSync(path.join(seed, '.gitignore'), 'node_modules\n');
  fs.mkdirSync(path.join(seed, 'src/content/posts'), { recursive: true });
  fs.writeFileSync(path.join(seed, 'src/content/posts/old.md'), '---\nid: "AO-007"\ntitle: "Old"\n---\n\nOld.\n');
  git(seed, 'add', '.');
  git(seed, 'commit', '-q', '-m', 'seed');
  git(seed, 'push', '-q', origin, 'HEAD:refs/heads/main');

  const [a, b] = ['a', 'b'].map((n) => path.join(root, n));
  for (const clone of [a, b]) {
    git(root, 'clone', '-q', '-b', 'main', origin, clone);
    link(clone);
  }
  const head = git(a, 'rev-parse', 'HEAD');
  const [ra, rb] = await Promise.all([run(a, 'First draft'), run(b, 'Second draft')]);
  assert.equal(ra.status, 0, ra.out);
  assert.equal(rb.status, 0, rb.out);
  assert.match(ra.out, /Claimed AO-00[89] on origin\/main/);
  assert.match(rb.out, /Claimed AO-00[89] on origin\/main/);
  assert.deepEqual([idOf(a, 'first-draft'), idOf(b, 'second-draft')].sort(), ['AO-008', 'AO-009']);

  // main gained only the claims, one commit each; the clones' branches and files are as they were, plus the post.
  git(a, 'fetch', '-q', 'origin');
  const claims = git(a, 'show', 'origin/main:scripts/tools/claimed-ids.txt');
  assert.equal(claims.split('\n')[0], priorClaim);
  assert.match(claims, /^AO-008 \d{4}-\d{2}-\d{2}$/m);
  assert.match(claims, /^AO-009 \d{4}-\d{2}-\d{2}$/m);
  assert.doesNotMatch(claims, /draft/i);
  assert.equal(git(a, 'diff', '--name-only', head, 'origin/main'), 'scripts/tools/claimed-ids.txt');
  assert.equal(git(a, 'rev-list', '--count', `${head}..origin/main`), '2');
  for (const [clone, slug] of [[a, 'first-draft'], [b, 'second-draft']]) {
    assert.equal(git(clone, 'rev-parse', 'HEAD'), head);
    assert.equal(git(clone, 'status', '--porcelain'), `?? src/content/posts/${slug}.md`);
  }

  // Offline: the post is still made, with an id past the last claims this clone fetched, and it says so.
  git(a, 'remote', 'set-url', 'origin', path.join(root, 'gone.git'));
  const off = await run(a, 'Offline draft');
  assert.equal(off.status, 0, off.out);
  assert.match(off.out, /AO-010 is NOT claimed: could not fetch origin\/main/);
  assert.equal(idOf(a, 'offline-draft'), 'AO-010');
});
