// rehype-post-images through Astro's own Markdown processor: every post picture but the first loads lazily, a loading
// the post wrote wins, smaller copies are offered, a video below the opening waits for its poster, and a live notebook
// (AO-073) gets neither a loading attribute nor copies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import rehypePostImages from '../../scripts/build/rehype-post-images.mjs';

const ROOT = new URL('../../', import.meta.url);
const publicDir = fileURLToPath(new URL('public/', ROOT));
const BODY = [
  '<img src="/media/earthlight/desk.webp" alt="one">',
  '',
  '<figure><img src="/media/earthlight/dinner.webp" alt="two"></figure>',
  '',
  '<img src="/media/earthlight/dray.webp" alt="three" loading="eager">',
  '',
  '<ao-slider><img src="/media/earthlight/chaos.webp" alt="a"><img src="/media/earthlight/crack.webp" alt="b"></ao-slider>',
].join('\n');

const md = await createMarkdownProcessor({ rehypePlugins: [[rehypePostImages, { publicDir }]], syntaxHighlight: false });
const imgs = (html) => [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const loadingOf = (tag) => tag.match(/ loading="([^"]*)"/)?.[1] ?? null;
// Read only for its path: this test never opens or edits the notebook.
const render = (file) => md.render(BODY, { fileURL: new URL(file, ROOT), frontmatter: {} });

test('the first picture is left as written, the rest load lazily, an explicit loading wins', async () => {
  const tags = imgs((await render('src/content/posts/a-test-post.md')).code);
  assert.equal(tags.length, 5);
  assert.deepEqual(tags.map(loadingOf), [null, 'lazy', 'eager', 'lazy', 'lazy']);
  for (const t of tags) assert.match(t, / width="\d+" height="\d+"/);
});

test('a live notebook gets no loading attribute', async () => {
  const tags = imgs((await render('src/content/posts/teardown-lab.md')).code);
  assert.equal(tags.length, 5);
  assert.deepEqual(tags.map(loadingOf), [null, null, 'eager', null, null]);
  for (const t of tags) assert.match(t, / width="\d+" height="\d+"/);
});

const page = async (body, file = 'src/content/posts/a-test-post.md') => (await md.render(body, { fileURL: new URL(file, ROOT), frontmatter: {} })).code;
const attr = (tag, name) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? null;
const LONG = 'A line of text above it. '.repeat(50);

test('a picture offers smaller copies and ends with itself, at the width of its slot', async () => {
  const [plain, half] = imgs(await page([
    '<img src="/media/earthlight/desk.webp" alt="one">', '',
    '<ao-compare cols="3"><img src="/media/earthlight/dinner.webp" alt="two"></ao-compare>'].join('\n')));
  const set = attr(plain, 'srcset').split(', ');
  assert.match(set[0], /^\/_astro\/pic\/720-[0-9a-f]{8}\/media\/earthlight\/desk\.webp 720w$/);
  assert.match(attr(half, 'srcset'), /^\/_astro\/pic\/231-/);
  assert.equal(set.at(-1), `/media/earthlight/desk.webp ${attr(plain, 'width')}w`);
  assert.equal(attr(plain, 'src'), '/media/earthlight/desk.webp');
  assert.equal(attr(plain, 'sizes'), '(max-width: 760px) calc(100vw - 36px), 720px');       // it opens the post: no "auto"
  assert.equal(attr(half, 'sizes'), 'auto, (max-width: 760px) calc(100vw - 36px), 231px');
});

test('the smallest copy is exactly as wide as the slot the stylesheets give the picture', async () => {
  const img = '<img src="/media/earthlight/desk.webp" alt="one">', fig = `<figure>${img}</figure>`;
  for (const [body, width] of [
    [img, 720],
    [fig, 640],                                                                         // a browser's own margins
    [`<figure class="flush">${img}</figure>`, 720],
    [`<div class="gallery">${img}</div>`, 353],
    [`<div class="gallery-280">${fig}</div>`, 272],
    [`<div class="gallery-280"><figure class="flush">${img}</figure></div>`, 352],
    [`<div class="gallery-110">${img}</div>`, 114],
    [`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px">${img}</div>`, 231],
    [`<ao-compare>${fig}${fig}</ao-compare>`, 353],
    [`<ao-compare cols="1">${fig}</ao-compare>`, 720],
    [`<ao-compare cols="3"><figure class="wide">${img}</figure></ao-compare>`, 720],
    [`<ao-blind><div data-row="Trial 1">${fig}${fig}${fig}</div></ao-blind>`, 232],
    [`<ao-matrix cols="Plain|Eight steps|Clay"><div data-row="101">${fig}</div></ao-matrix>`, 182],
    [`<ao-slider>${img}${img}</ao-slider>`, 718],
  ]) {
    const html = await page(body.replace('>', '>\n'));                                  // the outer tag on its own line, as posts write it
    assert.match(attr(imgs(html)[0], 'srcset'), new RegExp(`^/_astro/pic/${width}-`), body);
  }
});

test('a live notebook, a pixelated picture and one with its own srcset get no copies', async () => {
  const one = '<img src="/media/earthlight/desk.webp" alt="one">';
  assert.equal(attr(imgs(await page(one, 'src/content/posts/teardown-lab.md'))[0], 'srcset'), null);
  assert.equal(attr(imgs(await page('<img src="/chibi.webp" class="pixelated" alt="">'))[0], 'srcset'), null);
  assert.equal(attr(imgs(await page('<img src="/media/earthlight/desk.webp" srcset="/x.webp 2x" alt="">'))[0], 'srcset'), '/x.webp 2x');
});

test('a first picture far below the opening loads lazily too', async () => {
  assert.equal(loadingOf(imgs(await page(`${LONG}\n\n<img src="/media/earthlight/desk.webp" alt="one">`))[0]), 'lazy');
});

test('a video waits for its poster and preload, unless the post opens with it or it is a live notebook\'s', async () => {
  const video = '<video src="/media/x.mp4" poster="/media/earthlight/desk.webp" controls preload="metadata"></video>';
  const tag = async (...a) => (await page(...a)).match(/<video\b[^>]*>/)[0];
  const waiting = await tag(`${LONG}\n\n${video}`);
  assert.equal(attr(waiting, 'data-poster'), '/media/earthlight/desk.webp');
  assert.equal(attr(waiting, 'data-preload'), 'metadata');
  assert.equal(attr(waiting, 'preload'), 'none');
  assert.equal(attr(waiting, 'poster'), null);
  assert.match(waiting, / width="\d+" height="\d+"/);
  assert.equal(attr(await tag(video), 'poster'), '/media/earthlight/desk.webp');
  assert.equal(await tag(`${LONG}\n\n${video}`, 'src/content/posts/teardown-lab.md'), video.replace('</video>', ''));
});
