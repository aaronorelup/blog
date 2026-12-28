// Whose "I" a page is (WRITING.md "Voice"). A post or notes page with a `voice` in its frontmatter was written by that
// AI agent as "I"; one without is Aaron's. Everything that must know who "I" is asks here, so an agent's "I" is never
// read as Aaron: the schemas, the byline (post/PostHeader.astro), the head (chrome/Head.astro, lib/jsonld.js), the text
// for agents (lib/agent-text.js), RAG Goobie (lib/ask/, whose RULES name each agent too) and scripts/build/contracts.mjs.
export const VOICES = { claude: 'Claude', astra: 'Astra' };
export const VOICE_KEYS = Object.keys(VOICES);

// The agent's name, or null on a page of Aaron's.
export const agentOf = (voice) => (VOICE_KEYS.includes(voice) ? VOICES[voice] : null);
export const authorOf = (voice) => agentOf(voice) ?? 'Aaron';
// Whether a name authorOf() gave is an agent's.
export const isAgent = (name) => Object.values(VOICES).includes(name);
export const bylineOf = (voice) => {
  const name = agentOf(voice);
  return name && `Written by ${name}. Every “I” here is ${name}.`;
};
