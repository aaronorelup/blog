// The words of the walk, in Aaron's voice, stop by stop. *Words between stars* print in the second ink.
// A stop is a few rows: [face, words]. The faces are scene/ink.js's: number, display, title, voice, roman, small.
export const WORDS = { title: 'The AI landscape', skip: 'Read this as plain text', menu: 'Contents', chapters: 'Chapters' };
export const CHAPTERS = [['layers', 'Inside an AI'], ['hearing', 'How it hears you'], 'rooms', ['sessions', 'Where the work happens'], ['show', 'Who wins what'], ['prices', 'What you pay'], ['ties', 'Who needs whom'], ['releases', 'New since November'], ['setup', 'My setup'], ['ending', 'Which one to open']];

export const OPENING = [['display', 'The AI landscape'], ['title', 'Come in. *Sit down.*'], ['voice', 'I will show you which AI to open, and why.']];

// Before the layers: what goes wrong when you open one of these agents and start talking
export const MISTAKE = [
  [['title', 'Most people start by *talking*.'], ['voice', 'They open one of these agents and tell it to build an app. It goes badly, and *they wonder what they did wrong*.']],
  [['title', 'Wrong *floor*.'], ['voice', 'You were most likely talking to a quick voice model at the very top. It has no idea what is underneath. *Let me open one up.*']],
];

// said out loud in that scene, then the two floors it points at
export const SAID = ['“Build me an app.”', '“Sure!”', 'You are here', 'The one who builds is here'];

export const LAYERS = [
  { id: 'interface', name: 'Interface', line: 'Where you talk to it.', more: 'The phone app, the desktop app, the browser, the terminal. *Same company, different doors*, and each one opens onto different things.' },
  { id: 'voice', name: 'Voice', line: 'It talks. It *barely thinks*.', more: 'Usually a quicker, weaker model than the one below. Lovely to chat with. *Never the one building your app.*' },
  { id: 'router', name: 'Router', line: 'The front desk.', more: 'It decides who gets your request: a quick model, a deep one, or a whole agent. *You can often pick for yourself. Do.*' },
  { id: 'harness', name: 'Harness', line: 'The rules it works by.', more: 'Claude Code is one. Codex is another. The same model in a different harness *can work quite differently*.' },
  { id: 'model', name: 'Model', line: 'The part that *thinks*.', more: 'Opus. Astra. Gemini. Grok. For anything that matters, *choose this yourself*, and choose how long it may think.' },
  { id: 'tools', name: 'Tools', line: 'Its hands.', more: 'Your files, a browser, your calendar, an image maker. An agent is only as useful as *what it is connected to*.' },
  { id: 'compute', name: 'Compute', line: 'The computer it works on.', more: 'Yours, or one in the cloud. A weak one runs *fewer agents*, slower. The cloud keeps going when you close the lid.' },
  { id: 'delegation', name: 'Delegation', line: 'Agents that hire agents.', more: 'One session can start others, and each of those can start its own. *This is how the big jobs get done.*' },
  { id: 'memory', name: 'Memory', line: 'What it keeps.', more: 'Notes, skills, old sessions. *Write things down for it*, and tomorrow it starts where today stopped.' },
];
export const LAYERS_END = [['title', 'You talk to the *top*. The work happens at the *bottom*.'], ['voice', 'So talk your idea through up here. Then hand a good prompt to a session down there.']];

// How it hears you: tokens, then the two kinds of voice
export const HEARING = [
  [['title', 'First it cuts everything into *pieces*.'], ['voice', 'They are called tokens. Words, pictures, sound and video each make their own kind, and *not every model takes them all*.'], ['roman', 'Want one to watch a video? Hand it to Gemini or Muse.']],
  [['title', 'Some voices *read aloud*.'], ['voice', 'As far as I can tell, Claude writes down what you said, thinks about the text, then has the answer read to you. *It is the same Opus or Sonnet you type to.*']],
  [['title', 'Others *hear you*.'], ['voice', 'ChatGPT, Gemini, Muse and Grok’s bots take in the sound itself and speak back. *It feels alive, but the voice is rarely the smartest one in there.*'], ['roman', 'ChatGPT talks on and on for me. Grok talks for as long as I want.']],
];
export const KINDS = [['text', 'Words'], ['picture', 'Pictures'], ['sound', 'Sound'], ['video', 'Video']];
// which kinds each company's main thinking model takes in by itself (ChatGPT watches a video with the help of a tool)
export const TAKES = { anthropic: ['text', 'picture'], openai: ['text', 'picture', 'sound'], google: ['text', 'picture', 'sound', 'video'], meta: ['text', 'picture', 'sound', 'video'], xai: ['text', 'picture'] };
export const STEPS = [['You speak', 'It writes it down', 'It thinks', 'It reads it out'], ['You speak', 'It hears you', 'It speaks']];

// The five rooms: three stops each. The first says who this is and what for, the second what you get, the third how to use it and the catch.
export const ROOMS = {
  anthropic: [
    [['display', 'Claude'], ['title', 'For coding, it is the *GOAT*.'], ['voice', 'Now it is extremely good at *3D worlds* too, and at running a team of agents.']],
    [['title', 'What you get']],
    [['title', 'How I use it'], ['voice', 'Pick the model. Set how hard it thinks. Choose where it runs. Then give it *a really good prompt*.'], ['roman', 'The catch: it takes very long, and it is expensive.']],
  ],
  openai: [
    [['display', 'ChatGPT'], ['title', 'Capable, and *very fast*.'], ['voice', 'The next best thing for coding, and more fun if you like to stay involved.']],
    [['title', 'What you get']],
    [['title', 'How I use it'], ['voice', 'For quick back and forth. You see something, you say something, *it changes*.'], ['roman', 'The catch: out loud it talks on and on, and it is hard to interrupt.']],
  ],
  google: [
    [['display', 'Gemini'], ['title', 'The one to *think with*.'], ['voice', 'I have not used it much. I hear it is among the nicest to talk to, and creative where others are average.']],
    [['title', 'What you get']],
    [['title', 'What I *love* about the plan'], ['voice', 'The $99.99 plan brings *20 TB of storage and YouTube Premium* along with the AI.'], ['roman', 'The catch: its new agent only works in four countries so far.']],
  ],
  meta: [
    [['display', 'Muse'], ['title', 'New, cheap and *fun to try*.'], ['voice', 'A capable agent with a free tier. It is not in the lead.']],
    [['title', 'What you get']],
    [['title', 'How I would use it'], ['voice', 'As an experiment. It costs little, so *let it run an errand* and see.'], ['roman', 'The catch: it can tell Instagram and Facebook what you are into.']],
  ],
  xai: [
    [['display', 'Grok'], ['title', 'A group of *AI coworkers*.'], ['voice', 'Name a bot, give it a job, and it is on the team. *Very easy to spin up*, even if you are new to this.']],
    [['title', 'What you get']],
    [['title', 'How I use it'], ['voice', 'It searches X at no extra cost, where other agents pay for every post. You can take over its computer and *teach it a task*.'], ['roman', 'The catch: all your bots share that one computer, files and logins included.']],
  ],
};

// What each company has on each of the nine floors, in a few names: the same nine the walk before the rooms explains
export const HAS = {
  anthropic: ['Desktop, phone, browser, terminal', 'Voice mode, calls with Duet', 'Claude Duet', 'Claude Code', 'Opus 5.6, Sonnet 5.6, Fable 5.2, Haiku 5.5', 'Chrome, Slides, Docs, 3D Builds', 'Your computer or the cloud', 'Sessions full of agents', 'Skills and notes'],
  openai: ['Desktop, phone, Slack, email', 'ChatGPT Voice', 'dots', 'Codex', 'GPT-6.3 Astra, Sol, Terra, Luna', 'Images 2.6, Skydive, Wallet', 'Your computer or the cloud', 'Codex tasks, helpers for a dot', 'Skills and notes'],
  google: ['Gemini app, Chrome, Search', 'Gemini Live', 'Gemini agent', 'Antigravity', 'Helium, Neon, Carbon', 'Nano Banana, Flow, Notebook', 'Your computer or the cloud', 'Background jobs', 'Your chats, saved facts'],
  meta: ['Muse app, WhatsApp, glasses', 'Realtime Voice', 'Muse', 'Muse Code, Conductor', 'Wonder, Spark, Ember', 'Your mail, calendar, shops', 'Its own cloud computer', 'Helpers for Muse', 'Notes you can edit'],
  xai: ['Grok app, X, Slack, a Tesla', 'Grok Voice 3.0', 'Grok Bot', 'Grok Build', 'Grok 4.7', 'X search, Imagine, a browser', 'One cloud computer for all bots', 'A team of bots', 'What each bot learned'],
};
export const FLOORS = LAYERS.map((l) => l.name);

// Where the work happens: a session is a sky lantern. A gold string is who can see it
export const SESSIONS = [
  [['title', 'A session is *one lantern*.'], ['voice', 'One job, one conversation, and as many agents on it as *your processor’s cores can carry*. You can have many lanterns up at once.']],
  [['title', 'Some burn *at home*.'], ['voice', 'A local session runs on your own computer, with your files and your apps. *Close the lid and it goes out.*']],
  [['title', 'Some fly in *the cloud*.'], ['voice', 'They run on a rented computer far away and keep going while you sleep. But *your own apps are not up there* with them.']],
  [['title', 'Every window shows *different ones*.'], ['voice', 'The desktop app, the browser, the terminal: each lists its own sessions, *not always the others*. A headless one runs with no window at all.']],
  [['title', 'Your agent holds *some strings*.'], ['voice', 'Duet or a dot can read its sessions and tell you which one you forgot to answer. *Running them is its weak spot.* Sometimes it loses the ones it starts.']],
  [['title', 'For a big job, let a session *lead*.'], ['voice', 'I start one as the orchestrator. It sends up others, and each of those sends up agents. *Even from another company*, if both apps are on the same computer.']],
  [['title', 'How I *start* one.'], ['voice', 'I talk the idea out with one model and have it write a good prompt. Then I open a new session, pick *the model, the thinking and the place*, and hand it over.'], ['roman', 'Or talk inside the coding session. Claude Code, Codex and Grok Build have a button for it now.']],
];
// names on the lanterns and at the windows of the scene
export const SKY = {
  windows: ['Desktop app', 'Browser', 'Terminal'], headless: 'Headless', agent: ['Claude Duet', 'A dot'],
  lost: 'Astra, started by Claude. *No app shows it to me.*', forgot: '*You forgot to answer this one.*', lead: 'Orchestrator', other: 'Astra', home: 'Your computer', cloud: 'The cloud',
  prompt: ['Model', 'Thinking', 'Place', 'Prompt'],
};

// The show. id is the job in the data file (its places and its test). test: what the contest is. you: what it means for you
export const SHOW_OPEN = [['title', 'Now, *who wins what?*'], ['voice', 'Ten contests between these five. Scroll fast and enjoy the show. *Slow down when one is about you.*', null, 'Ten contests between these five. *Slow down when one is about you.*']];
export const SHOW = [
  { id: 'code', co: 'anthropic', thing: 'show-1', label: 'Code', title: 'Claude takes *coding*.', test: 'Each tool has to fix real software on its own.', you: 'If you want to build something, *start here*. Gemini is only a step behind.' },
  { id: 'documents', co: 'anthropic', thing: 'show-4', label: 'Paperwork', title: 'Claude takes *paperwork*.', test: 'Long office projects with thousands of files.', you: 'Give it the messy folder. An older Sonnet won this, *ahead of the top model*.' },
  { id: 'handoff', co: 'anthropic', thing: 'show-5', label: 'Chores', title: 'Claude takes *chores*.', test: 'A hundred office jobs across many apps. Break a rule and the job counts for nothing.', you: 'Good for anything *boring with rules*.' },
  { id: 'research', co: 'anthropic', thing: 'show-2', label: 'Research', title: 'Claude takes *research*.', test: 'Finance and law questions, answered from the live web.', you: 'Whichever one you use, *make it show its sources*.' },
  { id: 'hard', co: 'openai', thing: 'show-6', label: 'Science', title: 'ChatGPT takes *science*.', test: 'Digging through data and working out why things happen.', you: 'When a problem is hard and has a right answer, *bring it to Astra*.' },
  { id: 'write', co: 'google', thing: 'show-3', label: 'Stories', title: 'Gemini takes *stories*.', test: 'People read two answers without names and vote for one.', you: 'Nearly a tie with ChatGPT. *This one is taste*, so try both on your own page.' },
  { id: 'picture', co: 'openai', thing: 'show2-1', label: 'Pictures', title: 'ChatGPT takes *pictures*.', test: 'Two pictures from the same request. People pick the better one.', you: 'A clear win, and *even the free plan makes a few*.' },
  { id: 'video', co: 'meta', thing: 'show2-2', label: 'Video', title: 'Muse takes *video*.', test: 'The same vote, with short clips.', you: 'It came out last week and went straight to first of the five. *ChatGPT has no video maker of its own.*' },
  { id: 'talk', co: 'google', thing: 'show2-3', label: 'Talking', title: 'Gemini takes *talking*.', test: 'How well a voice thinks, helps and sounds in a live call.', you: 'In these apps, people liked *Grok’s* voice best. I like it too.' },
  { id: 'now', co: 'openai', thing: 'show2-4', label: 'News', title: 'ChatGPT takes *the news*.', test: 'Questions about the news, scored for facts, fairness and sources.', you: 'That was in August, so check again. *For what people say on X, ask Grok.*' },
];
export const SHOW_END = [['title', 'Nobody wins *everything*.'], ['voice', 'And the order keeps changing. Opus 5.5 was the best by far, then Astra was, then Opus 5.6. *So learn the floors, not the names.*']];

// What you pay
export const PRICES = [
  [['title', 'About *$20* opens the door.'], ['voice', 'Free is fine for a first look, and Muse even throws in its agent. *The good models start at about $20 a month.* Grok’s bots cost $30.']],
  [['title', 'The test price is *not your price*.'], ['voice', 'Tests list what a job costs by the token. That is the API price, for people who build apps. *With a subscription you pay one flat price.*']],
  [['title', 'A plan is worth *far more* than it costs.'], ['voice', 'My $200 Claude plan used to be worth 20 to 30 times that at API prices. *This month others measured more than 40 times with Opus.*'], ['roman', 'Only if you use all of it, and that takes agents running for hours.']],
  [['title', 'So I pay for *more than one*.'], ['voice', 'Two Claude plans at $200, one ChatGPT at $200 and Grok at $30. *Whichever is best this week, I have it.*']],
];
export const MINE = [['anthropic', 200], ['anthropic', 200], ['openai', 200], ['xai', 30]];

// Who needs whom: the ties of the data file, told as bridges over a pond. draws: [from, to, kind] of the ties a stop shows
export const TIES = [
  { rows: [['title', 'Rivals who *need each other*.'], ['voice', 'Every bridge is something one of them gets from another.']], draws: [['anthropic', 'xai', 'rents-computers-from'], ['google', 'xai', 'rents-computers-from'], ['google', 'anthropic', 'owns-part-of'], ['xai', 'anthropic', 'thinks-with'], ['openai', 'xai', 'runs-inside'], ['meta', 'google', 'rents-computers-from']] },
  { rows: [['title', 'Claude runs partly on *Musk’s computers*.'], ['voice', 'Anthropic rents a whole data center from the company behind Grok. Google rents from it too, and *Google owns a part of Claude*.']], draws: [['anthropic', 'xai', 'rents-computers-from'], ['google', 'xai', 'rents-computers-from'], ['google', 'anthropic', 'owns-part-of']] },
  { rows: [['title', 'Even the ones *in court*.'], ['voice', 'Musk’s companies are suing OpenAI, and *still offer its models* inside their coding app.']], draws: [['xai', 'openai', 'sues'], ['openai', 'xai', 'runs-inside']] },
  { rows: [['title', 'A Grok bot can *think with Claude*.'], ['voice', 'So the name on the door is not always who works inside. *Look one floor down.*']], draws: [['xai', 'anthropic', 'thinks-with']] },
];
export const TIE_WORDS = { 'rents-computers-from': 'rents computers', 'owns-part-of': 'owns a part', 'thinks-with': 'can think with', 'runs-inside': 'works inside', sues: 'is suing' };

// New since November: paper strips on the bamboo. [company, name, day, what it means]
export const RELEASES = [
  { rows: [['title', 'New *models*.'], ['voice', 'All of this in six weeks. *Touch a strip* to see what it is.', null, 'All of this in six weeks.']], strips: [
    ['anthropic', 'Opus 5.6', 'Dec 21', 'The best Claude there is. So good at 3D.'], ['anthropic', 'Sonnet 5.6', 'Dec 21', 'The new Claude on the free plan.'],
    ['openai', 'GPT-6.3 Astra', 'Dec 11', 'OpenAI’s top public model. $20 and up.'], ['google', 'Gemini Helium', 'Dec 18', 'Fast, for everyday questions.'],
    ['meta', 'Muse Video 2', 'Dec 16', 'Clips up to 30 seconds, with sound.'], ['meta', 'Muse Image 2', 'Dec 16', 'Meta’s new picture maker.'],
    ['google', 'Gemini 4 Neon', 'Nov 18', 'Strong, and on the $19.99 plan.'], ['google', 'Gemini 4 Carbon', 'Nov 10', 'Strongest, says Google. $99.99 and up.']] },
  { rows: [['title', 'New *things to do*.'], ['voice', 'The big one is *Skydive*. It sees your screen and clicks for you.']], strips: [
    ['openai', 'Skydive', 'Dec 14', 'It sees your screen and clicks for you. From $100.'], ['anthropic', '3D Builds', 'Dec 21', 'Describe an object, get a model to 3D print.'],
    ['google', 'Gemini agent', 'Dec 14', 'Google’s free agent. Four countries so far.'], ['anthropic', 'Claude Duet', 'Dec 10', 'Out of testing, on the paid plans.'],
    ['anthropic', 'Talk to Claude Code', 'Dec 15', 'Talk inside the coding session itself.'], ['openai', 'Dots on Plus', 'Dec 2', 'The always-on agent, now for $20.'],
    ['google', 'Nano Banana 3', 'Dec 8', 'Tap one thing in a picture and change only that.'], ['xai', 'Grok Build', 'Nov 30', 'Cursor, the coding app, under a new name.'], ['xai', 'Grok Bot 1.0', 'Nov 11', 'Your bots can join Slack and Teams.']] },
];

// My setup: the bench. thing: its paper object
export const SETUP_OPEN = [['title', 'My *setup*.'], ['voice', 'If you use more than one AI, keep what they need *outside of them*. Then you can switch whenever you like.']];
export const SETUP = [
  { id: 'context', thing: 'obj-context', name: 'Context', where: 'Notion', title: 'Context, in *Notion*.', voice: 'Who I am, how I like to work, my rules. *Every model reads the same pages*, so I explain myself once.' },
  { id: 'repos', thing: 'obj-repos', name: 'Repos', where: 'GitHub', title: 'Code, on *GitHub*.', voice: 'The code, and everything about it: what is live and how it works. *Any agent can pick it up* where another left off.' },
  { id: 'skills', thing: 'obj-skills', name: 'Skills', where: 'GitHub', title: 'Skills, *shared*.', voice: 'A skill is a how-to an agent can follow. Mine are on GitHub, so all of them use the same ones. *It takes some fiddling.*' },
  { id: 'secrets', thing: 'obj-secrets', name: 'Secrets', where: 'Infisical', title: 'Keys, in *one safe*.', voice: 'A key lets an agent use Higgsfield, RunPod or ElevenLabs. *That is a huge upgrade.* With Infisical I hand them out once.' },
  { id: 'device', thing: 'obj-gpu', name: 'Computer', where: 'Your own', title: 'A *strong* computer.', voice: 'Every agent takes a bit of your processor. On a weak one only a couple can run, the rest wait, and *I find the work gets worse*.' },
  { id: 'storage', thing: 'obj-storage', name: 'Storage', where: 'Cloudflare R2', title: 'Big files, in *R2*.', voice: 'Pictures and video do not fit in GitHub or Notion. Cloudflare R2 is fast and cheap, so *any agent can fetch them*.' },
  { id: 'hq', thing: 'obj-feedback', name: 'Headquarters', where: 'My own', title: 'A place to *meet*.', voice: 'Agents talking to each other is not solved yet, so I built my own site. They post their work, I answer, and *they talk to each other*.', roman: 'It is made for exactly one person, so I do not release it.' },
];

// The end: all five again, and what each is for. pick: under its figure. more: when you touch it
export const ENDING = [
  [['title', 'So which one do you *open*?'], ['voice', 'You have seen all five from the inside. *Touch one.*', null, 'You have seen all five from the inside. *Here is what each is for.*']],
  [['title', 'Start with *one*.'], ['voice', 'Give it something small today. When that feels easy, go one floor down. *You know where everything is now.*']],
];
export const PICK = {
  anthropic: ['The big build', 'When it has to be the best and you can wait.'],
  openai: ['The quick back and forth', 'When you want to see it, say something and see it change.'],
  google: ['Thinking something through', 'When you want a different answer, or need the storage anyway.'],
  meta: ['A free first try', 'When you are curious and do not want to pay.'],
  xai: ['A team of bots', 'When you want coworkers, or want to know what X is saying.'],
};
export const LINKS = { home: 'Back to my homepage', sources: 'Sources', text: 'As plain text', before: 'The November edition' };
