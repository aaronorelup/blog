// Each spread pairs a short note about the journal with an entry a reader can explore.
// The image, date and number on the left belong to the linked post.
export const POSTS = [
  {
    id: 'AO-007',
    title: 'The Ledger',
    stamp: 'Why I write',
    takeaway: 'I keep a public journal of what I make with AI.\nI write the posts I wish I’d found when I started, back when I had working code and no idea where to put it.',
    button: 'Read about my first projects',
    href: '/ledger/no-vs-code-no-terminal/',
    topic: 'Learning',
    date: '2026-08-08',
    image: '/media/previews/no-vs-code-no-terminal.webp',
    alt: 'Aaron in a green kimono, scratching his head at his laptop with a cable unplugged beside him.'
  },
  {
    id: 'AO-008',
    title: 'One monster at a time',
    stamp: 'What I had to learn',
    takeaway: 'I wanted a game where AI invents every monster you meet. My computer could only make one at a time.\nSo I wrote about what happens while you wait and what to do if the next monster never shows up.',
    button: 'How I built the game',
    href: '/ledger/monster-hunter-was-my-degree/',
    topic: 'Games',
    date: '2026-08-08',
    image: '/media/previews/monster-hunter-was-my-degree.webp',
    alt: 'Luminel, a glowing moth with starry blue wings in a mossy forest.'
  },
  {
    id: 'AO-053',
    title: 'Three videos I didn’t like',
    stamp: 'What went wrong',
    takeaway: 'I asked AI to illustrate every line of a song. Three videos later, none of them felt like the song.\nI put all three in one post so you can see where my directions led.',
    button: 'Compare the three cuts',
    href: '/ledger/still-on-shift-concept/',
    topic: 'Music videos',
    date: '2026-10-16',
    image: '/media/previews/still-on-shift-concept.webp',
    alt: 'A drowned hand holding a tally counter that reads 0200 in the third cut of Still on Shift.'
  },
  {
    id: 'AO-054',
    title: 'Directing Jefrie’s jump',
    stamp: 'A trick worth sharing',
    takeaway: 'Some shots are easier to act out than describe. I give AI a rough 3D version of the move.\nI wrote down each step and laid the sketch over the film so you can see how closely it followed my lead.',
    button: 'See the shots side by side',
    href: '/ledger/previs-film-flow/',
    topic: 'Film',
    date: '2026-10-16',
    image: '/media/previews/previs-film-flow.webp',
    alt: 'A gray 3D sketch of Jefrie launching herself with her tail beside the finished shot.'
  }
];

export const MORE = {
  cover: 'The Ledger',
  title: 'Your turn',
  stamp: 'Start with a question',
  takeaway: 'Curious how much one of my films cost?\nBrowse The Ledger by project or choose “Ask RAG Goobie” to have AI look through my posts for you.',
  button: 'Open The Ledger',
  href: '/ledger/',
  icons: [7, 8, 53, 54, 58, 81, 65, 67, 69, 72, 66, 63, 62, 61, 60, 59, 56, 55]
    .map(n => `/media/icons/AO-${String(n).padStart(3, '0')}-96.webp`)
};
