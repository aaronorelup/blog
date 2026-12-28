// The schema.org data of a listed post, its notes, /about/ and the homepage (src/lib/jsonld.js): one @graph a page
// with the owner's Person beside it, and the text it is written as: no title can break out of the script element.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blogPosting, notesArticle, person, profilePage, scriptText, webSite } from '../../src/lib/jsonld.js';
import { OWNER, SOCIAL } from '../../src/data/site.js';

const url = 'https://aaronorelup.com/ledger/a/';
const PERSON = 'https://aaronorelup.com/about/#person';
const post = {
  headline: 'A title',
  description: 'What happened.',
  published: new Date('2026-11-10'),
  url,
  image: 'https://aaronorelup.com/og/a.jpg?v=12345678',
};
const owner = { '@type': 'Person', '@id': PERSON, name: 'Aaron Orelup', url: 'https://aaronorelup.com/about/' };
const node = (data) => data['@graph'][0];

test('the owner: one Person, his profiles the ones the footer links, and no portrait', () => {
  assert.deepEqual(person(url), { ...owner, sameAs: SOCIAL.map((s) => s.href) });
  assert.equal(person(url).name, OWNER.name);
  assert.ok(person(url).sameAs.includes('https://x.com/AaronOrelup'));
  assert.equal('image' in person(url), false);
});

test('a listed post: a BlogPosting of what the page already states, published and written by the owner', () => {
  assert.deepEqual(blogPosting(post), {
    '@context': 'https://schema.org',
    '@graph': [{
      '@type': 'BlogPosting',
      headline: 'A title',
      description: 'What happened.',
      datePublished: '2026-11-10T00:00:00.000Z',
      url,
      mainEntityOfPage: url,
      image: 'https://aaronorelup.com/og/a.jpg?v=12345678',
      inLanguage: 'en',
      isPartOf: { '@id': 'https://aaronorelup.com/#website' },
      publisher: { '@id': PERSON },
      author: owner,
    }, person(url)],
  });
  assert.equal(node(blogPosting(post)).author.name, OWNER.name);
  assert.equal(scriptText(blogPosting(post)).includes('dateModified'), false);
});

test('a post Claude or Astra wrote as "I" names no author, and is the same otherwise', () => {
  const { author, ...rest } = node(blogPosting(post));
  assert.deepEqual(author, owner);
  for (const voice of ['claude', 'astra']) {
    const byAgent = blogPosting({ ...post, voice });
    assert.equal('author' in node(byAgent), false, voice);
    assert.equal(scriptText(byAgent).includes('author'), false, voice);
    assert.deepEqual(node(byAgent), rest);
    assert.deepEqual(node(byAgent).publisher, { '@id': PERSON });
  }
  // Only those are voices (src/data/authors.js): with none, the author is the owner.
  assert.deepEqual(node(blogPosting({ ...post, voice: undefined })).author, author);
});

test('a post with no share image claims none', () => {
  assert.equal('image' in node(blogPosting({ ...post, image: undefined })), false);
});

test("a notes page: an Article, part of its post, by its post's voice", () => {
  const notes = { headline: 'Notes', description: 'How.', url: `${url}notes/`, postUrl: url };
  assert.deepEqual(notesArticle(notes), { '@context': 'https://schema.org', '@graph': [{
    '@type': 'Article', headline: 'Notes', description: 'How.', url: `${url}notes/`, mainEntityOfPage: `${url}notes/`,
    isPartOf: { '@id': url }, inLanguage: 'en', publisher: { '@id': PERSON }, author: owner,
  }, person(url)] });
  for (const voice of ['claude', 'astra']) assert.equal('author' in node(notesArticle({ ...notes, voice })), false, voice);
  assert.equal('datePublished' in node(notesArticle(notes)), false);
});

test('/about/: a ProfilePage about the owner', () => {
  const page = 'https://aaronorelup.com/about/';
  assert.deepEqual(profilePage(page),
    { '@context': 'https://schema.org', '@graph': [{ '@type': 'ProfilePage', url: page, mainEntity: { '@id': PERSON } }, person(page)] });
});

test('the homepage: a WebSite with a name, a url and its publisher, no SearchAction', () => {
  const home = 'https://aaronorelup.com/';
  assert.deepEqual(webSite(home), { '@context': 'https://schema.org', '@graph': [{
    '@type': 'WebSite', '@id': 'https://aaronorelup.com/#website', name: 'Aaron Orelup', url: home, inLanguage: 'en',
    publisher: { '@id': PERSON },
  }, person(home)] });
  assert.equal(scriptText(webSite(home)).includes('SearchAction'), false);
});

test('the script text: no "<" survives, and it parses back to the same data', () => {
  const hostile = { ...post, headline: 'He said "stop" </script><script>alert(1)</script> <!-- \\  ', description: "it's <b>&amp;" };
  const text = scriptText(blogPosting(hostile));
  assert.equal(text.includes('<'), false);
  assert.deepEqual(JSON.parse(text), blogPosting(hostile));
  assert.equal(node(JSON.parse(text)).headline, hostile.headline);
  // A "<" is written as the six characters <, not as a doubled backslash.
  assert.equal(scriptText({ a: '<' }), '{"a":"\\u003c"}');
});
