// The page's words that are not the story (story.js) and not a sourced claim (src/data/ai-landscape/2026-12-23.json).
export const SITE = 'https://aaronorelup.com/ai-landscape/';

export const COPY = {
  title: 'The AI landscape',
  description: 'Which AI to open, and why. A walk through the nine layers of an AI and the rooms of Claude, ChatGPT, Gemini, Meta AI and Grok.',
  a11y: { text: 'This page now reads as plain text.', next: 'Next:', sideways: 'Table, scrolls sideways' },
  jobs: { untested: 'Not tested', order: ['write', 'picture', 'research', 'everyday', 'documents', 'code', 'handoff', 'now', 'talk', 'see', 'video', 'hard'] },
  rooms: { free: 'Free', untold: 'not disclosed' },
  sources: {
    title: 'Sources', facts: 'facts', pages: 'pages', lead: 'Every fact in the essay and the pages it rests on, all read on December 23, 2026. Confirmed means we read it at the source. Reported means someone says so and we could not check it there.',
    back: 'Back to the page', confirmed: 'Confirmed', reported: 'Reported', jobs: 'The jobs', cross: 'Privacy, ads and who needs whom', until: 'may change after',
  },
};

// The names people know. Company names come from the data.
export const NAME = { anthropic: 'Claude', openai: 'ChatGPT', google: 'Gemini', meta: 'Meta AI', xai: 'Grok' };
export const MAKER = { anthropic: 'Anthropic', openai: 'OpenAI', google: 'Google', meta: 'Meta', xai: 'SpaceX' };

// The nine floors of every stack, from the top, by their ids in the facts
export const PARTS = ['interface', 'voice', 'router', 'harness', 'model', 'tools', 'compute', 'delegation', 'memory'].map((id) => ({ id }));
