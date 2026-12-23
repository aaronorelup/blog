// The visual essays, newest first: pages that explain one subject in pictures you scroll through, with a source behind
// every fact. /visual-essays/ (components/essays/EssaysView.astro) hangs one scroll for each. To add one: an entry here
// and its picture, 1600x900 WebP, in public/media/visual-essays/. Plain data only.
//   answers: what a reader knows afterwards, three to five short lines. checked: the day its facts were last read.
//   links: its other doors (sources, older editions).
import { LISTED, SNAPSHOTS } from './ai-landscape.js';

const [newest, ...older] = SNAPSHOTS;
const month = (date) => new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

const landscape = {
  slug: 'ai-landscape',
  title: 'The AI landscape',
  href: '/ai-landscape/',
  line: 'Claude, ChatGPT, Gemini, Meta AI and Grok side by side. Which one to open for each job, what it costs and what is inside.',
  answers: [
    'Which AI to open for twelve everyday jobs',
    'What you get for free, for about $20 and for $100 and up',
    'Which agents keep working after you close your laptop',
    'What each company does with your chats',
  ],
  checked: newest.date,
  picture: {
    src: '/media/visual-essays/ai-landscape.webp',
    alt: 'Five stacks of slabs on a white floor, one each for Claude, ChatGPT, Gemini, Meta AI and Grok, over the title AI Landscape',
  },
  links: [
    { label: 'Every source', href: `/ai-landscape/${newest.date}/sources/` },
    ...older.map((s) => ({ label: `The ${month(s.date)} edition`, href: `/ai-landscape/${s.date}/` })),
  ],
};

export const VISUAL_ESSAYS = [...(LISTED ? [landscape] : [])];
