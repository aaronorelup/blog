// The cranes: at the end of a post a reader can fold the page into one (components/post/Crane.astro, scripts/crane/),
// and every crane hangs on one shared string at /cranes/ (scripts/cranes/, worker/cranes/). Every word both show, and
// each topic's paper: a traditional pattern (scripts/crane/patterns.js), its ground and its line. Copy: WRITING.md.
export const THOUSAND = 1000;

export const PAPERS = {
  video:    { pattern: 'seigaiha', name: 'waves',        ground: '#2f4a6d', line: '#c9d5df' },
  art:      { pattern: 'asanoha',  name: 'hemp leaf',    ground: '#b5482e', line: '#f3dcc3' },
  '3d':     { pattern: 'kikko',    name: 'tortoise shell', ground: '#3b7378', line: '#d4e2da' },
  games:    { pattern: 'uroko',    name: 'fish scales',  ground: '#6b4668', line: '#e6d3dd' },
  agents:   { pattern: 'shippo',   name: 'seven treasures', ground: '#b4842a', line: '#f7e6bd' },
  learning: { pattern: 'yagasuri', name: 'arrow feathers', ground: '#5c6b3c', line: '#dfe3c4' },
  site:     { pattern: 'kanoko',   name: 'fawn spots',   ground: '#a8566a', line: '#f8dfe0' },
};
export const PLAIN = { pattern: 'kanoko', name: 'plain', ground: '#8e8375', line: '#e9dfcc' };
export const paperOf = (topic) => PAPERS[topic] ?? PLAIN;

const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const place = (n) => ((n - 1) % THOUSAND) + 1;

export const COPY = {
  fold: 'Fold this page',
  about: 'Every word of the post is on this sheet. It becomes a crane.',
  again: 'Fold it again',
  folding: 'Folding it now.',
  folded: 'Folded',
  // what the note says once this reader's crane is counted, as text and links
  mine: ([n, iso]) => [`Yours is crane ${place(n)} of a thousand, folded ${day(iso)}. `, { href: `/cranes/#crane-${n}`, text: 'See where it hangs' }],
  lost: ['This one flew off before it could be counted. ', { href: '/cranes/', text: 'See the others' }],
  uncounted: ['This one could not be counted. ', { href: '/cranes/', text: 'See the others' }],   // when it stayed

  // the page at /cranes/
  title: 'A thousand cranes',
  tale: 'Each one was a post on this site until a reader folded it. Find the sheet at the end of a post. The old story says whoever folds a thousand gets a wish. Nobody has decided whose this one is.',
  // last: the last place taken on this string, or null when it can't be asked. from: the string's first number.
  // newest: the highest number on any string.
  count: (last, from = 1, newest = last) => (last === null ? ['The string can’t be reached right now. Try again in a while.']
    : newest >= from + THOUSAND ? ['All thousand are here. ', { href: '/cranes/', text: 'See the string being filled now' }]
      : last >= THOUSAND ? ['All thousand are here. Somebody make the wish.']
        : [last ? `${last} so far. ${THOUSAND - last} to go. ` : 'None yet. All thousand to go. ',
          ...(from > 1 ? [{ href: `/cranes/#crane-${from - 1}`, text: 'See the thousand before' }] : [])]),
  first: 'Fold the first one',
  // a crane's two lines: what it was, and when and by whom it was folded
  tag: (c, title) => [title ?? 'A post since taken down', `Crane ${place(c.n)}, folded ${day(c.day)}${c.own ? ' by you' : ''}`],
  many: (n) => (n === 1 ? '1 crane' : `${n} cranes`),
  list: 'What they were folded from',
  scene: 'The string of cranes',
  hint: 'Drag to turn it. Point at a crane to see what it was. Arrow keys work too.',
  touch: 'Drag to turn it. Tap a crane to see what it was.',
  noscript: 'The string is drawn with JavaScript, which is off here.',
};
