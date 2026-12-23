// Every word of the page that is not a sourced claim. The claims live in src/data/ai-landscape/2026-12-23.json.
export const SITE = 'https://aaronorelup.com/ai-landscape/';

export const COPY = {
  title: 'The AI landscape',
  description: 'Which AI to open, and why. A walk through the nine layers of an AI and the rooms of Claude, ChatGPT, Gemini, Meta AI and Grok.',
  nav: {
    label: 'Chapters', open: 'Contents', close: 'Close', checked: 'Checked', answers: 'Just the answers', short: 'Answers', sources: 'Sources',
    essays: 'Visual essays', skip: 'Read this as plain text',
  },
  a11y: {
    text: 'This page now reads as plain text.', next: 'Next:', sideways: 'Table, scrolls sideways', close: 'Close',
  },
  open: {
    chapter: 'Start', print: 'AI landscape',
    promise: 'Five companies want to be your AI.',
    more: 'See which one to open for each job, what it costs and what is inside.',
    walk: 'Show me around', answers: 'Just give me the answers', scroll: 'Scroll',
  },
  jobs: {
    chapter: 'Pick a job', title: 'What do you want to do?', open: 'Open', untested: 'Not tested',
    second: 'Or', cheap: 'For free', cheapest: 'Cheapest', heights: 'How tall they stand', order: 'The order below', heightsNote: 'is their place among these five on this test:', absent: 'is not on it.', absents: 'are not on it.', changed: 'New since November',
    verdict: { clear: 'Clear winner', close: 'Close call', untested: 'Nobody has tested this' }, noTest: 'no test yet',
    more: 'What else the tests say', of: 'by',
    tab: { write: 'Writing', picture: 'Pictures', research: 'Research', everyday: 'Questions', documents: 'Big files', code: 'Code', handoff: 'Whole tasks', now: 'News', talk: 'Talking', see: 'Camera', video: 'Video', hard: 'Math, science' },
    order: ['write', 'picture', 'research', 'everyday', 'documents', 'code', 'handoff', 'now', 'talk', 'see', 'video', 'hard'],
  },
  hood: {
    chapter: 'What is inside', title: 'Every AI is a stack of nine parts',
    lead: 'Say you ask for this:', ask: 'Find me a cheap flight to see my mom in May.',
    called: 'Engineers call it the',
    groups: ['What you touch', 'What thinks', 'What does the work'],
    end: 'Two apps with the same brain can feel completely different.', endMore: 'The other eight parts are why. Next, open all five and see what each company put in them.',
  },
  rooms: {
    tabs: ['The short version', 'What you get', 'What is inside'],
    best: 'Good at', catch: 'The catch', pick: 'Pick it if', skip: 'Look elsewhere if', leader: 'Run by', makes: 'What it makes', models: 'The brains it sells', plans: 'What you pay', month: 'a month', free: 'Free', upTo: 'to',
    inside: 'Its agent, part by part', agent: 'The parts below belong to', context: 'words at once',
    untold: 'not disclosed',
    state: { released: 'You can use it now', preview: 'Test version', announced: 'Announced, not out', closing: 'Closing', 'not-said': 'The company does not say', none: 'It has none' },
    by: 'Made by',
  },
  pay: {
    chapter: 'Prices', title: 'What you pay', lead: 'The same money buys different things.',
    steps: ['Free', 'About $20', '$100 and up', 'The small print'], none: 'No plan at this price', month: 'a month',
    train: 'Do your chats train its AI?', off: 'How to turn it off', ads: 'Ads', said: { yes: 'Yes, unless you say no', no: 'No', asks: 'It asks you first' }, adsYes: 'Yes', adsNo: 'None today',
  },
  away: {
    chapter: 'While you are away', title: 'Now close your laptop', lead: 'All five now have an agent that keeps working in the cloud. This is the cheapest way to get each one.',
    from: 'Cheapest way in', asks: 'When it stops to ask you', runs: 'Where it works', free: 'Free', month: 'a month',
  },
  ties: {
    chapter: 'Who needs whom', title: 'Rivals who need each other', all: 'Every tie on this page', outside: 'And five more outside the five',
    kind: { 'rents-computers-from': 'rents computers from', 'thinks-with': 'thinks with', 'owns-part-of': 'owns part of', powers: 'powers', sues: 'is suing', 'runs-inside': 'runs inside' },
  },
  changes: { chapter: 'What changed', title: 'What changed in six weeks', lead: 'Since the last edition on November 10.' },
  end: {
    chapter: 'The end', title: 'Pick by the job, not the logo',
    line: 'Nobody wins every job. Each one has a free option, and the order changes every few weeks.',
    answers: 'All twelve answers', sources: 'Every source', newest: 'Read the newest edition', before: 'The November edition', essays: 'More visual essays', data: 'The facts as a file', top: 'Back to the start',
    made: 'Made by Aaron Orelup with Claude Opus 5.6. The rooms are cut-paper pictures made with AI.',
  },
  answers: { title: 'Just the answers', lead: 'Twelve jobs, one line each. Tests and prices as of', job: 'You want to', open: 'Open', free: 'Cheapest way', company: 'Which company is which', close: 'Close' },
  proof: {
    label: 'Where this comes from', close: 'Close', confirmed: 'Confirmed', confirmedMore: 'We read it on the page named here.', reported: 'Reported', reportedMore: 'Someone says so, and we could not check it at the source.',
    read: 'Read on', until: 'It may change after', all: 'All sources', wait: 'Fetching the sources', lost: 'The sources did not load.', again: 'Try again', published: 'dated',
  },
  sources: {
    title: 'Sources', facts: 'facts', pages: 'pages', lead: 'Every fact in the essay and the pages it rests on, all read on December 23, 2026. Confirmed means we read it at the source. Reported means someone says so and we could not check it there.',
    back: 'Back to the page', confirmed: 'Confirmed', reported: 'Reported', jobs: 'The jobs', cross: 'Privacy, ads and who needs whom', until: 'may change after',
  },
  ref: { one: '1 source', many: 'sources', reported: 'reported', past: '(that date has passed)' },
};

// The names people know. Company names come from the data.
export const NAME = { anthropic: 'Claude', openai: 'ChatGPT', google: 'Gemini', meta: 'Meta AI', xai: 'Grok', outside: 'Someone else', microsoft: 'Microsoft', amazon: 'Amazon', apple: 'Apple', nvidia: 'Nvidia', tesla: 'Tesla' };
export const MAKER = { anthropic: 'Anthropic', openai: 'OpenAI', google: 'Google', meta: 'Meta', xai: 'SpaceX' };

// The nine parts: a name anyone can picture, the engineers' word, and what it does with the request.
export const PARTS = [
  { id: 'interface', name: 'Where you talk', word: 'interface', group: 0, does: 'You type the request in an app, or in a chat you already use.' },
  { id: 'voice', name: 'The voice', word: 'voice', group: 0, does: 'If you say it out loud, this part turns sound into words and words into sound.' },
  { id: 'router', name: 'The front desk', word: 'router', group: 1, does: 'It decides who takes the job. A flight search goes to an agent that can use the web.' },
  { id: 'harness', name: 'The rulebook', word: 'harness', group: 1, does: 'Software around the brain. It says what to try next, when to double-check and when to ask you.' },
  { id: 'model', name: 'The brain', word: 'model', group: 1, does: 'It reads the request and works out each step. This is the part with the famous names.' },
  { id: 'tools', name: 'The hands', word: 'tools', group: 2, does: 'They open the airline sites, compare the prices and check your calendar.' },
  { id: 'compute', name: 'The computer', word: 'compute', group: 2, does: 'All of that has to run somewhere. Your laptop, or a machine in the cloud that never sleeps.' },
  { id: 'delegation', name: 'The helpers', word: 'delegation', group: 2, does: 'It can send several helpers at once, one for each airline, and compare what they bring back.' },
  { id: 'memory', name: 'The notebook', word: 'memory', group: 2, does: 'It remembers which city your mom lives in and that you hate early flights.' },
];
