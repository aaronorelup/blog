// The id claim behind `npm run new-post`. Two sessions that each drafted a post from the same main used to get the
// same AO-### and found out only when the second one landed (AO-110, December 2026: a film with the id drawn on every
// frame had to be rendered again). So new-post fetches origin/main, takes one past the highest id in this checkout,
// in origin/main's posts and in its CLAIMS file, and pushes one commit to main that adds only that id to CLAIMS.
// GitHub takes a push to main only on top of the main it was built from, so of two sessions claiming at once one is
// turned away: it fetches again and takes the next id. The commit is built from origin/main's tree in a temporary
// index, so the checkout, its branch and HEAD are never touched. Offline, outside a git checkout of the blog, or with
// NEW_POST_NO_CLAIM=1, the id comes from what this checkout knows and new-post says it is not claimed. CLAIMS holds
// ids and days only, never a title or a slug: the repo is public.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const CLAIMS = 'scripts/tools/claimed-ids.txt';
const ID = /^AO-(\d+)$/;
const TRIES = 5;
const num = (id) => Number(ID.exec(id ?? '')?.[1] ?? 0);
const top = (ids) => Math.max(0, ...ids.map(num));
export const idOf = (n) => `AO-${String(n).padStart(3, '0')}`;
// The ids in a CLAIMS file's text: the first word of each line that is an id ("# ..." lines are notes).
export const claimedIn = (text) => text.split('\n').map((l) => l.trim().split(/\s+/)[0]).filter((w) => ID.test(w));

function git(root, args, { env, input } = {}) {
  return execFileSync('git', ['-C', root, ...args], {
    encoding: 'utf8', input, timeout: 60_000, stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...env },
  }).replace(/\s+$/, '');
}
const why = (e) => (String(e.stderr ?? '').trim().split('\n').filter(Boolean).pop() || e.message).slice(0, 240);
const same = (a, b) => {
  const real = (p) => fs.realpathSync.native(path.resolve(p));
  const [x, y] = [real(a), real(b)];
  return process.platform === 'win32' ? x.toLowerCase() === y.toLowerCase() : x === y;
};

// The post ids and claimed ids at a commit.
function idsAt(root, rev) {
  let posts = '';
  try {
    posts = git(root, ['grep', '-h', '-o', '-E', '^id:[[:space:]]*["\']?AO-[0-9]+', rev, '--', ':(glob)src/content/posts/*.md']);
  } catch (e) {
    if (e.status !== 1) throw e; // 1: no post has an id there
  }
  return [...posts.split('\n').map((l) => /AO-\d+/.exec(l)?.[0]).filter(Boolean), ...claimedIn(claimsAt(root, rev))];
}
function claimsAt(root, rev) {
  try { return git(root, ['show', `${rev}:${CLAIMS}`]); } catch { return ''; }
}

// The next id and whether it is claimed on origin/main. localIds: the ids this checkout's posts and CLAIMS hold.
// lines: what happened, for new-post to print.
export function claimNextId(root, localIds, day) {
  const lines = [];
  const unclaimed = (reason, more = []) => {
    const id = idOf(Math.max(top(localIds), top(more)) + 1);
    lines.push(`${id} is NOT claimed: ${reason}. Another session can take the same id until this post reaches main;`,
      'npm run check flags two posts with one id, and the one that lands second runs new-post again.');
    return { id, claimed: false, lines };
  };
  if (process.env.NEW_POST_NO_CLAIM === '1') return unclaimed('NEW_POST_NO_CLAIM=1 skips the claim');
  try {
    if (!same(git(root, ['rev-parse', '--show-toplevel']), root)) return unclaimed('this folder is not the top of a git checkout');
  } catch {
    return unclaimed('this folder is not a git checkout');
  }
  let last = '';
  for (let i = 0; i < TRIES; i++) {
    try {
      git(root, ['fetch', '--quiet', 'origin', '+refs/heads/main:refs/remotes/origin/main']);
    } catch (e) {
      let known = [];
      try { known = idsAt(root, 'refs/remotes/origin/main'); } catch { /* never fetched */ }
      return unclaimed(`could not fetch origin/main (${why(e)}), so the id is from this checkout and the last fetch`, known);
    }
    let base, ids;
    try {
      base = git(root, ['rev-parse', 'refs/remotes/origin/main']);
      ids = idsAt(root, base);
    } catch (e) {
      return unclaimed(`could not read origin/main's ids (${why(e)})`);
    }
    const id = idOf(Math.max(top(localIds), top(ids)) + 1);
    if (i === 0) lines.push(`Fetched origin/main (${base.slice(0, 8)}).`);
    const was = claimsAt(root, base);
    const text = `${was || '# Post ids taken by npm run new-post (scripts/tools/claim-id.mjs): id, then the day. Never edit by hand.'}\n${id} ${day}\n`;
    const index = path.join(os.tmpdir(), `new-post-index-${process.pid}-${Date.now()}-${i}`);
    let commit;
    try {
      const blob = git(root, ['hash-object', '-w', '--stdin'], { input: text });
      const env = { GIT_INDEX_FILE: index };
      git(root, ['read-tree', base], { env });
      git(root, ['update-index', '--add', '--cacheinfo', `100644,${blob},${CLAIMS}`], { env });
      const tree = git(root, ['write-tree'], { env });
      // The nonce makes every claim commit unique. Without it two sessions with one git identity that claim the same id
      // in the same second build byte-identical commits, and the second push "succeeds" as a no-op: both get the id
      // (seen in CI on 11 Dec 2026, the concurrency test of tests/unit/new-post-claim.test.mjs).
      commit = git(root, ['commit-tree', tree, '-p', base, '-m', `Claim ${id} for a new post (npm run new-post)`, '-m', `claim ${randomUUID()}`]);
    } catch (e) {
      return unclaimed(`could not make the claim commit (${why(e)})`, ids);
    } finally {
      fs.rmSync(index, { force: true });
    }
    let changed = '';
    try { changed = git(root, ['diff-tree', '-r', '--name-only', '--no-commit-id', base, commit]); } catch { /* not pushed */ }
    if (changed !== CLAIMS) return unclaimed(`the claim commit would change more than ${CLAIMS}`, ids);
    try {
      git(root, ['push', '--quiet', 'origin', `${commit}:refs/heads/main`]);
      lines.push(`Claimed ${id} on origin/main in commit ${commit.slice(0, 8)} (only ${CLAIMS} changes), so no other session gets it.`);
      return { id, claimed: true, commit, lines };
    } catch (e) {
      last = why(e);
      // Turned away because main moved since the fetch (another claim or push): fetch again, take the next id. If main
      // has not moved, origin refused the push for another reason (no right to push, a protected branch).
      let now = base;
      try {
        git(root, ['fetch', '--quiet', 'origin', '+refs/heads/main:refs/remotes/origin/main']);
        now = git(root, ['rev-parse', 'refs/remotes/origin/main']);
      } catch { /* the next try's fetch says why */ }
      if (now === base) return unclaimed(`origin refused the push (${last})`, ids);
      lines.push(`${id}: main moved while claiming it, trying again.`);
    }
  }
  let known = [];
  try { known = idsAt(root, 'refs/remotes/origin/main'); } catch { /* keep the local ids */ }
  return unclaimed(`main moved under ${TRIES} claims in a row (${last})`, known);
}
