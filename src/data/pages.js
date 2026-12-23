// The <title> and description of each page that has no content file, by its address. The page puts them in its head
// (chrome/Head.astro) and its share card is drawn from them (lib/og/pages.js), so the two never differ.
const SITE = 'Aaron Orelup';
const NOW = 'Now + Setup';

export const PAGES = {
  '/': {
    title: `${SITE} · the tea house`,
    description: "Aaron Orelup's tea house. Everything I learn about AI, free for you. You're never more than a month behind.",
  },
  '/ledger/': {
    title: `The Ledger · ${SITE}`,
    description: "A running ledger of what I'm learning about AI: agents, automation and whatever breaks along the way.",
  },
  '/projects/': {
    title: `Projects · ${SITE}`,
    description: 'Everything I’ve made or am making, sorted by what you can do with it: games to play in the browser, apps to download, films to watch, and the private tools behind them.',
  },
  '/visual-essays/': {
    title: `Visual essays · ${SITE}`,
    description: 'One subject each, explained in pictures you scroll through, with a source behind every fact. The first one compares Claude, ChatGPT, Gemini, Meta AI and Grok.',
  },
  '/music/': {
    title: `Music · ${SITE}`,
    description: 'One building at two in the morning where every room is a song. Play the DJ sets, listen at the walls, drop a cassette, sit in the cinema or take the jukebox in the garage.',
  },
  '/about/': {
    title: `About · ${SITE}`,
    description: 'I build things with AI agents to find out where they actually hold up. Most of it is about making learning fun and open to anyone who wants it.',
  },
  '/cranes/': {
    title: `A thousand cranes · ${SITE}`,
    description: 'Posts here end in a sheet of paper with every word on it. Fold one and it becomes a crane on this string, next to everyone else’s.',
  },
  '/research/': {
    title: `Research · ${SITE}`,
    description: "Standalone research documents. They're deeper and drier than ledger entries, written to be handed to an agent as much as read by a person.",
  },
  '/now/': {
    title: `${NOW} · ${SITE}`,
    description: "What I'm working on and the setup I do it with. Every update is dated, and the old ones stay below.",
  },
};

// The <title> of /now/<date>/: `day` as shortDate gives it.
export const nowTitle = (day) => `${NOW}, ${day} · ${SITE}`;
