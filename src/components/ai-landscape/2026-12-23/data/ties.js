// The order the ties are told in: a title for each step, and the ties (from, to, kind) it draws.
export const STEPS = [
  { title: 'Claude runs partly on Musk’s computers. His Grok Bot can think with Claude.', ties: [['anthropic', 'xai', 'rents-computers-from'], ['xai', 'anthropic', 'thinks-with']] },
  { title: 'Google rents computers from Musk too, and owns a piece of his company.', ties: [['google', 'xai', 'rents-computers-from'], ['google', 'xai', 'owns-part-of']] },
  { title: 'Google owns part of its rival Claude, and sells it chips.', ties: [['google', 'anthropic', 'owns-part-of'], ['anthropic', 'google', 'rents-computers-from']] },
  { title: 'Musk is suing OpenAI and selling its models at the same time.', ties: [['xai', 'openai', 'sues'], ['openai', 'xai', 'runs-inside']] },
  { title: 'Meta is said to be renting chips from Google.', ties: [['meta', 'google', 'rents-computers-from']] },
];

// The ties that leave the five, by from and to: what each is, in a few words.
export const OUTSIDE = {
  'microsoft openai': 'Microsoft owns part of OpenAI', 'apple openai': 'Apple and OpenAI are suing each other', 'xai tesla': 'Grok talks in Tesla cars',
  'google apple': 'Google helps run the new Siri', 'anthropic amazon': 'Anthropic rents computers from Amazon',
};
