// The frozen contracts over the dist/ the last `npm run build` wrote (P step 2 builds first), and each check shown
// failing on a seeded break, so a check that silently passes everything can't hide here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, previewsProblems, statsPagesProblems, rssProblems, baselineProblems, shareUrlProblems, shareImageProblems,
  imageSize, sitemapPaths, jsonLdProblems, agentFilesProblems, agentSlugs, agentNotes } from '../../scripts/build/contracts.mjs';
import { LIVE_NOTEBOOKS } from '../../src/data/exempt.js';
import { blogPosting, notesArticle, profilePage, scriptText, webSite } from '../../src/lib/jsonld.js';

const dist = fileURLToPath(new URL('../../dist', import.meta.url));
const listed = new Set(['a', 'b']);
const guid = (s) => `<guid isPermaLink="true">https://aaronorelup.com/ledger/${s}/</guid>`;

test('the built site keeps every contract', () => {
  assert.deepEqual(check(dist), []);
});

test('previews.json: its keys are exactly the listed posts, each card has an id and a title', () => {
  const card = { id: 'AO-001', title: 'A' };
  assert.deepEqual(previewsProblems({ posts: { a: card, b: card } }, listed), []);
  assert.equal(previewsProblems({ posts: { a: card } }, listed).length, 1);
  assert.equal(previewsProblems({ posts: { a: card, b: card, c: card } }, listed).length, 1);
  assert.equal(previewsProblems({ posts: { a: card, b: { id: 'AO-2' } } }, listed).length, 1);
  assert.equal(previewsProblems([], listed).length, 1);
});

test('stats-pages.txt: no unlisted post, nothing deeper than a post but its notes', () => {
  assert.deepEqual(statsPagesProblems('# x\n/\n/ledger/a/\n/ledger/b/notes/\n/courses/', listed), []);
  assert.equal(statsPagesProblems('/ledger/z/', listed).length, 1);
  assert.equal(statsPagesProblems('/ledger/z/notes/', listed).length, 1);
  assert.equal(statsPagesProblems('/ledger/a/private/', listed).length, 1);
});

test('rss.xml: one guid per listed post, each the post URL', () => {
  assert.deepEqual(rssProblems(guid('a') + guid('b'), listed), []);
  assert.equal(rssProblems(guid('a'), listed).length, 1);
  assert.equal(rssProblems(guid('a') + guid('b') + '<guid>https://aaronorelup.com/posts/a</guid>', listed).length, 1);
  assert.equal(rssProblems(guid('a') + guid('a') + guid('b'), listed).length, 1);
});

test('a page: one canonical and one og:url, both its own address', () => {
  const head = (canonical, og) => `<html lang="en"><head>${canonical}${og}</head><body><link rel="canonical" href="x"></body></html>`;
  const canonical = '<link rel="canonical" href="https://aaronorelup.com/ledger/a/">';
  const og = '<meta property="og:url" content="https://aaronorelup.com/ledger/a/">';
  assert.deepEqual(shareUrlProblems(head(canonical, og), '/ledger/a/'), []);
  assert.equal(shareUrlProblems(head(canonical, ''), '/ledger/a/').length, 1);
  assert.equal(shareUrlProblems(head('', og), '/ledger/a/').length, 1);
  assert.equal(shareUrlProblems(head(canonical, og), '/ledger/b/').length, 2);
  assert.equal(shareUrlProblems(head(canonical + canonical, og), '/ledger/a/').length, 1);
  assert.equal(shareUrlProblems(head(canonical, og.replace('/ledger/a/', '/ledger/a')), '/ledger/a/').length, 1);
});

test('a page that shares a picture: one og:image, a picture of the build of the right type and size, and its twitter:card', () => {
  const head = (...tags) => `<html lang="en"><head>${tags.join('')}</head><body><meta property="og:image" content="x"></body></html>`;
  const card = '<meta name="twitter:card" content="summary_large_image">';
  const image = (p) => `<meta property="og:image" content="https://aaronorelup.com${p}">`;
  const sizes = { '/og/page/about.jpg': { type: 'jpeg', width: 1200, height: 630 }, '/og/page/small.jpg': { type: 'jpeg', width: 600, height: 315 },
    '/og/page/about.png': { type: 'png', width: 1200, height: 630 }, '/courses/night.jpg': { type: 'jpeg', width: 1920, height: 1080 },
    '/courses/night.png': { type: 'png', width: 1920, height: 1080 }, '/courses/thumb.png': { type: 'png', width: 200, height: 200 } };
  const sizeOf = (p) => sizes[p] ?? null;
  const problems = (...tags) => shareImageProblems(head(...tags), '/about/', sizeOf);
  assert.deepEqual(problems(card, image('/og/page/about.jpg?v=0a1b2c3d')), []);
  assert.deepEqual(problems(card, image('/courses/night.jpg')), []);
  assert.deepEqual(problems(card, image('/courses/night.png')), []);
  assert.deepEqual(problems(), []);                                                     // no picture: nothing to check
  assert.deepEqual(problems(card), []);
  assert.equal(problems(image('/og/page/about.jpg')).length, 1);                       // a picture and no twitter:card
  assert.equal(problems(card.replace('summary_large_image', 'summary'), image('/og/page/about.jpg')).length, 1);
  assert.equal(problems(card, card, image('/og/page/about.jpg')).length, 1);
  assert.equal(problems(card, image('/og/page/about.jpg'), image('/og/page/about.jpg')).length, 1);
  assert.equal(problems(card, image('/og/page/gone.jpg')).length, 1);                  // declared, and not in the build
  assert.equal(problems(card, image('/og/page/small.jpg')).length, 1);                 // a card of the wrong size
  assert.equal(problems(card, image('/og/page/about.png')).length, 1);                 // a card of the wrong type
  assert.equal(problems(card, image('/courses/thumb.png')).length, 1);                 // too small for X
  assert.equal(problems(card, '<meta property="og:image" content="https://example.com/og/page/about.jpg">').length, 1);
});

test('imageSize: a JPEG frame header or a PNG header, and nothing else', () => {
  const jpeg = (sof) => Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xc4, 0, 3, 9, 0xff, sof, 0, 11, 8, 0x02, 0x76, 0x04, 0xb0, 3, 0, 0, 0]);
  assert.deepEqual(imageSize(jpeg(0xc0)), { type: 'jpeg', width: 1200, height: 630 });
  assert.deepEqual(imageSize(jpeg(0xc2)), { type: 'jpeg', width: 1200, height: 630 });   // progressive, as mozjpeg writes
  const png = Buffer.alloc(24);
  png.writeUInt32BE(0x89504e47, 0);
  png.writeUInt32BE(1200, 16);
  png.writeUInt32BE(630, 20);
  assert.deepEqual(imageSize(png), { type: 'png', width: 1200, height: 630 });
  assert.equal(imageSize(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')), null);
  assert.equal(imageSize(Buffer.from([0xff, 0xd8, 0xff, 0xd9])), null);
  assert.equal(imageSize(Buffer.alloc(0)), null);
});

test('the sitemap: its pages as paths', () => {
  const xml = '<urlset><url><loc>https://aaronorelup.com/</loc></url><url><loc>https://aaronorelup.com/now/2026-11-08/</loc><lastmod>2026-11-08</lastmod></url></urlset>';
  assert.deepEqual(sitemapPaths(xml), ['/', '/now/2026-11-08/']);
});

// The JSON-LD of a page as lib/jsonld.js writes it, through the same script text, and a page around blocks.
const block = (json) => `<script type="application/ld+json">${typeof json === 'string' ? json : scriptText(json)}</script>`;
const page = (...blocks) => `<html lang="en"><head><script>var a = 1;</script>${blocks.join('')}</head><body></body></html>`;
const A = 'https://aaronorelup.com/ledger/a/';
const art = { headline: 'a </script> b', description: 'd', published: new Date('2026-11-10'), url: A };
// The same graph with its first node changed.
const withNode = (data, change) => ({ ...data, '@graph': [change({ ...data['@graph'][0] }), ...data['@graph'].slice(1)] });

test('a listed post: one JSON-LD block that parses, a graph whose BlogPosting has the page address', () => {
  const good = block(blogPosting(art));
  assert.deepEqual(jsonLdProblems(page(good), '/ledger/a/'), []);
  assert.equal(jsonLdProblems(page(), '/ledger/a/').length, 1);
  assert.equal(jsonLdProblems(page(good, good), '/ledger/a/').length, 1);
  assert.equal(jsonLdProblems(page(good), '/ledger/b/').length, 1);
  assert.equal(jsonLdProblems(page(block(withNode(blogPosting(art), ({ url, ...n }) => n))), '/ledger/a/').length, 1);
  assert.equal(jsonLdProblems(page(block('{"url":"https://aaronorelup.com/ledger/a/"')), '/ledger/a/').length, 1);
  // The flat shape of before the graph is no longer enough.
  assert.equal(jsonLdProblems(page(block(`{"@type":"BlogPosting","url":"${A}"}`)), '/ledger/a/').length, 1);
  // An unescaped </script> in a title ends the block early: what is left does not parse.
  assert.equal(jsonLdProblems(page(`<script type="application/ld+json">${JSON.stringify(blogPosting(art))}</script>`), '/ledger/a/').length, 1);
});

test('a listed post: the owner publishes it and is its author, and is no author where the page says Claude or Astra wrote it', () => {
  const ours = blogPosting(art);
  const claude = blogPosting({ ...art, voice: 'claude' });
  const author = (data, a) => block(withNode(data, (n) => ({ ...n, author: a })));
  const owner = ours['@graph'][0].author;
  // Aaron's post: exactly the owner, nothing less and nothing more.
  assert.deepEqual(jsonLdProblems(page(block(ours)), '/ledger/a/'), []);
  assert.equal(jsonLdProblems(page(block(claude)), '/ledger/a/').length, 1);
  assert.equal(jsonLdProblems(page(author(ours, { ...owner, name: 'Claude' })), '/ledger/a/').length, 1);
  assert.equal(jsonLdProblems(page(author(ours, { ...owner, url: 'https://aaronorelup.com/' })), '/ledger/a/').length, 1);
  assert.equal(jsonLdProblems(page(author(ours, [owner, { ...owner, name: 'Claude' }])), '/ledger/a/').length, 1);
  // An agent's post: no author at all, not the owner and not a substitute, and still the owner's to publish.
  assert.deepEqual(jsonLdProblems(page(block(claude)), '/ledger/a/', true), []);
  assert.deepEqual(jsonLdProblems(page(block(blogPosting({ ...art, voice: 'astra' }))), '/ledger/a/', true), []);
  assert.equal(jsonLdProblems(page(block(ours)), '/ledger/a/', true).length, 1);
  assert.equal(jsonLdProblems(page(author(claude, { ...owner, name: 'Claude' })), '/ledger/a/', true).length, 1);
  assert.equal(jsonLdProblems(page(author(claude, null)), '/ledger/a/', true).length, 1);
  assert.equal(jsonLdProblems(page(block(withNode(claude, ({ publisher, ...n }) => n))), '/ledger/a/', true).length, 1);
});

test('the owner is a Person with his profiles, and every reference in the graph resolves', () => {
  const ours = blogPosting(art);
  const [post, person] = ours['@graph'];
  assert.ok(jsonLdProblems(page(block({ ...ours, '@graph': [post] })), '/ledger/a/').length >= 1);
  assert.equal(jsonLdProblems(page(block({ ...ours, '@graph': [post, { ...person, sameAs: [] }] })), '/ledger/a/').length, 1);
  const stray = withNode(ours, (n) => ({ ...n, isPartOf: { '@id': 'https://aaronorelup.com/#elsewhere' } }));
  assert.equal(jsonLdProblems(page(block(stray)), '/ledger/a/').length, 1);
});

test('a notes page and /about/: an Article part of its post, and a ProfilePage about the owner', () => {
  const notes = { headline: 'n', description: 'd', url: `${A}notes/`, postUrl: A };
  const at = (data, claude = false) => jsonLdProblems(page(block(data)), '/ledger/a/notes/', claude, 'Article');
  assert.deepEqual(at(notesArticle(notes)), []);
  assert.deepEqual(at(notesArticle({ ...notes, voice: 'claude' }), true), []);
  assert.equal(at(notesArticle(notes), true).length, 1);
  assert.equal(at(notesArticle({ ...notes, postUrl: 'https://aaronorelup.com/ledger/b/' })).length, 1);
  const about = profilePage('https://aaronorelup.com/about/');
  assert.deepEqual(jsonLdProblems(page(block(about)), '/about/', false, 'ProfilePage'), []);
  assert.equal(jsonLdProblems(page(block(webSite('https://aaronorelup.com/'))), '/about/', false, 'ProfilePage').length, 1);
});

test('the baseline: every path built or redirected', () => {
  const built = new Set(['/', '/ledger/a/']);
  assert.deepEqual(baselineProblems(['/', '/ledger/a/', '/posts/'], (p) => built.has(p), new Set(['/posts'])), []);
  assert.equal(baselineProblems(['/ledger/gone/'], (p) => built.has(p), new Set()).length, 1);
});

const SITE = 'https://aaronorelup.com';
const [{ slug: LIVE }] = Object.values(LIVE_NOTEBOOKS);

test('llms.txt, llms-full.txt and the twins (agentFilesProblems): an unlisted or draft slug, a dead link or a twin of no listed post each fail', () => {
  const listed = new Set(['a', 'b']);
  const built = () => true;
  const llmsOk = `- [AO-1](${SITE}/ledger/a.md) - [AO-2](${SITE}/ledger/b/) ${SITE}/ledger/previews.json ${SITE}/api/search?q=<text> ${SITE}/ledger/<slug>/`;
  const ok = { llms: llmsOk, full: 'see /ledger/a/ and /ledger/b/notes/', twins: ['a.md', 'b/notes.md'], unlisted: new Set(['z-hidden']) };
  assert.deepEqual(agentFilesProblems(ok, listed, built), []);
  assert.equal(agentFilesProblems({ ...ok, llms: `${llmsOk} ${SITE}/ledger/c.md` }, listed, built).length, 1);
  assert.equal(agentFilesProblems({ ...ok, full: 'the z-hidden post' }, listed, built).length, 1);
  assert.equal(agentFilesProblems({ ...ok, twins: ['a.md', 'z-hidden.md', `${LIVE}.md`] }, listed, built).length, 2);
  assert.deepEqual(agentFilesProblems(ok, listed, (p) => p !== '/ledger/b/'), ['llms.txt: links /ledger/b/, which is not built']);
  assert.deepEqual(agentFilesProblems({ ...ok, full: undefined }, listed, built), ['llms-full.txt: it was not built']);
  assert.deepEqual(agentFilesProblems({ ...ok, llms: `${llmsOk} ${SITE}/ledger/${LIVE}/` }, listed, built), []);
});

test('a notes page is held to the note\'s own voice: AO-067\'s notes are Claude\'s under Aaron\'s post', () => {
  assert.ok(agentNotes().has('the-thought-it-denied'));
  assert.ok(!agentSlugs().has('the-thought-it-denied'));
  const html = (author) => `<script type="application/ld+json">${scriptText(notesArticle({ headline: 'N', description: 'd',
    url: 'https://aaronorelup.com/ledger/the-thought-it-denied/notes/', postUrl: 'https://aaronorelup.com/ledger/the-thought-it-denied/',
    voice: author }))}</script>`;
  assert.deepEqual(jsonLdProblems(html('claude'), '/ledger/the-thought-it-denied/notes/', true, 'Article'), []);
  assert.ok(jsonLdProblems(html(undefined), '/ledger/the-thought-it-denied/notes/', true, 'Article').length > 0);
});

test('agentSlugs and agentNotes find what Claude and what Astra wrote, and nothing of Aaron\'s', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'voices-'));
  const put = (name, front) => fs.writeFileSync(path.join(dir, `${name}.md`), `---\n${front}\n---\nI wrote this.\n`);
  put('c', 'voice: claude\npost: c');
  put('a', 'voice: astra\npost: a');
  put('mine', 'title: Mine\npost: mine');
  assert.deepEqual([...agentSlugs(dir)].sort(), ['a', 'c']);
  assert.deepEqual([...agentNotes(dir)].sort(), ['a', 'c']);
});
