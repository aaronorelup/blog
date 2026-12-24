// The visual essays, newest first: pages that explain one subject in pictures you scroll through, with their sources on
// a page of their own. /visual-essays/ (components/essays/EssaysView.astro) hangs one scroll for each. To add one: an entry here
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
  line: 'Which AI to open, and why. First the nine layers under the chat box, then the rooms of Claude, ChatGPT, Gemini, Meta AI and Grok.',
  answers: [
    'Why talking to the top layer goes badly, and what to do',
    'What each of the five is good at, and the catch',
    'What you get for free, for $20 and for $100',
    'How I set mine up',
  ],
  checked: newest.date,
  picture: {
    src: '/media/visual-essays/ai-landscape.webp',
    alt: 'A tea house with a round window. Five stacks of coloured glass stand on the mats, each with its AI’s little figure on top: Claude, ChatGPT, Gemini, Meta AI and Grok',
  },
  links: [
    { label: 'Every source', href: `/ai-landscape/${newest.date}/sources/` },
    ...older.map((s) => ({ label: `The ${month(s.date)} edition`, href: `/ai-landscape/${s.date}/` })),
  ],
};

export const VISUAL_ESSAYS = [...(LISTED ? [landscape] : [])];
