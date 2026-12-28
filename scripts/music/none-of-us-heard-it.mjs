// Fills public/labs/none-of-us-heard-it/ from the repo the songs were made in. The page itself (index.html, page.css,
// page.js, scenes.js) is written by hand; everything this script writes is made again on every run.
//
//   node scripts/music/none-of-us-heard-it.mjs                      everything: texts, words, prompts, kit, every scene that is ready
//     --from <folder>     the music repo (../../genre-set)
//     --set <file>        which second of which song plays when (<from>/scenes/shared/set.json)
//     --scenes <folder>   where the finished scenes lie, one folder NN each (<from>/set/page/scenes)
//     --only 07,14        look at these scenes only, leave the others as they are
//     --drop 07           take a scene out again: its song shows its still, or its title
//   <from>/set/page/phone.json and phone/NN.webp: another still for phones, where the scene's own has words a narrow screen cuts off
//     --sound <set.mp3>   copy the set and all whole songs to public/media/music/ too (320k, constant bitrate)
//
// To add a scene later: put its folder NN where --scenes looks and run this. A scene is scene.js, media.json, notes.json,
// card.json, any other .json it reads, and media/ with still.webp. A folder with only media/still.webp gives the song
// that still picture, and a song without a folder keeps its place in the set and shows its title.
// The code and the text of a scene go into the page's folder. Everything it loads (media/) and its still go to
// public/media/music/none-of-us-heard-it/NN/, which `npm run media:push` sends to R2 with the sound: none of it is in git.
// Afterwards, when the set's sound or its times are new: `npm run music:press -- --only none-of-us-heard-it`.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { readManifest, writeManifest } from '../media/files.mjs';

const SLUG = 'none-of-us-heard-it';
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PAGE = path.join(ROOT, 'public/labs', SLUG), SOUND = path.join(ROOT, 'public/media/music'), MEDIA = path.join(SOUND, SLUG);
const args = process.argv.slice(2);
const given = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args[i + 1]; };
const list = (name) => (given(name) ?? '').split(',').filter(Boolean);
const FROM = path.resolve(given('from') ?? path.join(ROOT, '../../genre-set'));
const only = list('only'), drop = list('drop');
const at = (...p) => path.join(FROM, ...p);
const has = (p) => fs.existsSync(p);
const text = (p) => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(text(p));
const write = (p, data) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); };
const says = [];                    // what somebody should look at

const T = json(at('set/page/texts.json'));
const S = json(given('set') ?? at('scenes/shared/set.json'));
const order = S.songs.map((s) => s.nn);
for (const nn of order) if (!T[nn]) throw new Error(`no texts for ${nn}`);

// ---- names ----
const SLUGS = { 21: 'still-early' };    // "Ba'd Bakkeer" would read as "bad-bakkeer"
const main = (title) => title.replace(/ \(.*\)$/, '');
const slugOf = (nn) => SLUGS[+nn] ?? main(T[nn].title).normalize('NFD').replace(/[\u0300-\u036f'\u2019]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugs = Object.fromEntries(order.map((nn) => [nn, slugOf(nn)]));
if (new Set(Object.values(slugs)).size !== order.length) throw new Error('two songs have the same address');

// The set has its own order and the page shows no numbers, so a text that says "song 03" says its title here.
const quoted = (nn) => `“${main(T[nn].title)}”`;
const titled = (s) => s?.replace(/\bsongs (\d\d) and (\d\d)\b/g, (_, a, b) => `${quoted(a)} and ${quoted(b)}`).replace(/\bsong (\d\d)\b/g, (_, a) => quoted(a));

// ---- sounds from elsewhere: what, and whose. The makers wrote for each other: their notes name folders on their own
// machine and an engine nobody else has. Those are put in plain words here, one by one ----
const HOUSE = 'recordings that belong to the tools every agent was given';
const SAY = {
  'the voice: library voice \'Suzu\', speech only, 25 short, two voices tried takes in takes/': 'the voice, spoken only, 25 short takes',
  'ElevenLabs, model eleven_v3': 'ElevenLabs, library voice “Suzu”',
  'ElevenLabs eleven_v3, take H in takes/H.mp3': 'ElevenLabs, library voice “Lily”',
  'Lily speaking the original checkout line': 'the voice that says the checkout line',
  'Versilian Studios, VSCO 2 Community Edition samples in keep-warm-engine/instruments/winds (vlnsec, vlasec, vcsec)': 'Versilian Studios, VSCO 2 Community Edition',
  'Karoryfer Big Rusty Drums, local keep-warm-engine instruments/drums/rusty': 'Karoryfer, Big Rusty Drums',
  'Versilian Studios Virtuosity Drums, local keep-warm-engine instruments/drums/virt': 'Versilian Studios, Virtuosity Drums',
  'Karoryfer Swagbass and the playing noises in the local keep-warm-engine bass bank, instruments/bass': 'Karoryfer, Swagbass',
  'FreePats clean electric guitar EGuitarFSBS direct bridge, plus the local keep-warm-engine string mutes, instruments/guitar/strat and instruments/guitar/mutes': 'FreePats, clean electric guitar',
  'VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo, local keep-warm-engine instruments/winds/singseg': 'VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo',
  'Versilian Studios, local keep-warm-engine instruments/winds/trombone': 'Versilian Studios',
  'recorded basses in the keep-warm engine: Project16 Rickenbacker 4001 and Karoryfer Growlybass, Swagbass and Meatbass': 'Project16 Rickenbacker 4001, and Growlybass, Swagbass and Meatbass by Karoryfer',
  "the engine, kw.keys.rhodes": 'Jeff Learman',
  'keep-warm engine, jRhodes3d by Jeff Learman, CC BY 4.0': 'jRhodes3d by Jeff Learman',
  'keep-warm engine drum recordings (Karoryfer, Versilian Studios)': 'Karoryfer and Versilian Studios',
  "the kw engine's own recorded instruments (free libraries such as VSCO 2 CE, VCSL, Virtuosity Drums and Karoryfer's drums)": 'free libraries such as VSCO 2 CE, VCSL and Virtuosity Drums by Versilian Studios, and drums by Karoryfer',
  'recordings in the kw engine, which lists them as CC0 (VCSL, VSCO 2 CE)': 'Versilian Studios, VCSL and VSCO 2 CE',
  'sfzinstruments body_percussion and the Versilian Community Sample Library, both CC0, as they come with the kw engine': 'sfzinstruments body_percussion and the Versilian Community Sample Library',
  'freesound recordings, body_percussion, Swirly Drums (Karoryfer) and VCSL (Versilian Studios), through the engine: instruments/drums/SOURCES.tsv': 'Freesound, body_percussion, Swirly Drums by Karoryfer and VCSL by Versilian Studios',
  "the engine's own collection. The drums are Karoryfer's Big Rusty Drums": 'the drums are Big Rusty Drums by Karoryfer. The rest are ' + HOUSE,
  'Single recorded notes of electric guitar, electric bass, drums, trumpet, trombone, tuba, violin, string sections, solo singers and a chorus, all already inside the keep-warm engine': 'Single recorded notes of electric guitar, electric bass, drums, trumpet, trombone, tuba, violin, string sections, solo singers and a chorus',
  "start/tune.md, written for this song by somebody else and worked on from there": 'another agent, who wrote the start of the tune for this song',
  'from/local-song.flac, supplied with the brief': 'the bossa nova song that lay beside the prompt',
  'from/suno-song.mp3 (A Nice Day with Somebody Nice), separated with Demucs htdemucs_ft': '“A Nice Day with Somebody Nice”, made by Suno, taken apart with Demucs',
  "the original song 'Not in the Way' (from/02), made by another agent for this set": '“Not in the Way”, the song it remixes, made by another agent',
  'songs 01 (Ninety Horses) and 03 (The Bridge at Half Step) of this set, in from/01 and from/03; the entries below came with them': '“Ninety Horses” and “The Bridge at Half Step”. The entries below came with them',
  "freesound.org, CC0; the numbers are listed in song 03's song.json": 'freesound.org',
  "public domain recordings from Freesound, numbers in building.py (32635, 32638, 32639, 32642, 32643, 433669, 321476, 51438, 272022, 414763, 433861)": 'Freesound 32635, 32638, 32639, 32642, 32643, 433669, 321476, 51438, 272022, 414763 and 433861',
  'sounds/her_breath.wav; it came with the folder, origin not noted there': 'its origin was not noted',
  "a free speaking voice (Kokoro, a British one) sung with SoulX-Singer, both on this machine": 'a free speaking voice (Kokoro, a British one), made to sing with SoulX-Singer',
  "the engine's instrument folder, instruments/guitar/nylon. The engine's README lists it among recordings by other people that work only with your own copies; it does not name the author": HOUSE + '. Their author is not named there',
  "the engine's own sample set; the engine's papers do not name the source of that recording": HOUSE + '. Its author is not named there',
  'recordings in the kw engine; I found no exact source written down there': HOUSE + '. Their author is not named there',
  'nine recordings of eight frog species: Aravinth, Franz Anthony, 古國順, chiuluan, Cheng-Tao Lin and two CC0': 'nine recordings of eight frog species',
  'iNaturalist, CC BY and CC0, each listed in README.md': 'iNaturalist: Aravinth, Franz Anthony, 古國順, chiuluan, Cheng-Tao Lin and two unnamed people',
  'a baby crying, two CC0 recordings (freesound 211527 by the_yura, 151080 by PickleJones)': 'a baby crying, two recordings',
  'a plate breaking, CC0 (freesound 203375 by C_Rogers)': 'a plate breaking',
  'the singing: SoulX-Singer, an open singing model, run on this computer. Every note, length and word is written in score.py; the four voices are based on synthetic speakers, not on real people': 'the singing: SoulX-Singer, an open singing model. The four voices are based on synthetic speakers, not on real people',
  'huggingface.co/chiakic/chiaki-diffsinger, free to use with credit, not to be passed on': 'huggingface.co/chiakic/chiaki-diffsinger',
  "both voices and their breaths: singers female8 and male6 of VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0": 'both voices and their breaths: two singers of VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018)',
};
SAY['Kokoro-82M speaking voices bf_alice, bf_isabella, bf_emma and bm_george, run on this machine and turned into singing'] = 'the voices: four Kokoro-82M speaking voices, turned into singing';
SAY['feet, wood, hand and kitchen sounds, all CC0'] = 'feet, wood, hand and kitchen sounds';
const PER = { '28 a baby crying': 'Freesound 211527 by the_yura and 151080 by PickleJones, through ESC-50', '28 a plate breaking': 'Freesound 203375 by C_Rogers, through ESC-50' };
const LICENCE = /,? ?\(?\b(?:public domain|CC0|CC[ -]BY|CC Sampling Plus|Apache|MIT licen[cs]e|Creative Commons Attribution|free for any use|credit needed)\b[^,;)]*\)?/gi;
const plainly = (raw) => {
  const known = SAY[raw] ?? Object.entries(SAY).find(([k]) => k.length > 40 && raw.startsWith(k))?.[1];
  if (known) return known;
  const s = raw.replace(LICENCE, '').replace(/ \((?:[\w ]*\/)[^)]*\)/g, '').replace(/(?:, |:? ?\b)(?:in|from) (?:takes|from|voice|samples)\/[\w./]*/g, '').replace(/, (?:takes|with)\b.*asked\)/g, '').replace(/,? (?:through the (?:kw )?engine|run (?:locally|on this (?:machine|computer)))\b/g, '').replace(/\s+/g, ' ').replace(/[\s,;:]+$/, '').trim();
  return s && !/\b(?:engine|kw)\b/.test(s) ? s : HOUSE;
};
const soundsOf = (nn, j) => (j.outside_sounds ?? []).map((x) => {
  const what = plainly(x.what);
  return { what, from: PER[`${+nn} ${Object.keys(PER).map((k) => k.slice(3)).find((k) => what.startsWith(k))}`] ?? plainly(x.from) };
});

// ---- what lay beside the prompt ----
const BESIDE = {
  12: 'Beside it lay the whole song it remixes: the finished song, every part on its own, the raw takes and a card that explains it.',
  17: 'Beside it lay the two finished songs it names, with every part separate.',
  30: 'Beside it lay the picture it talks about.',
  31: 'Beside it lay the soul song it talks about.',
  32: 'Beside it lay the bossa nova song it talks about.',
};
const beside = (nn) => [BESIDE[+nn], has(at(`songs/${nn}/start/tune.md`)) && `${BESIDE[+nn] ? 'So did' : 'Beside it lay'} the start of a tune, written down note by note by another agent.`].filter(Boolean).join(' ');

// ---- scenes ----
const SCENES = path.resolve(given('scenes') ?? at('set/page/scenes'));
const files = (dir, under = '') => (has(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name), `${under}${e.name}/`) : [under + e.name])) : []);
const SERVED = /^(?:[\w-]+\.js|(?!manifest\.json$)[\w-]+\.json|media\/.+)$/;       // manifest.json is the hand-in's own list
const PHONE = has(at('set/page/phone.json')) ? json(at('set/page/phone.json')) : {};
const manifest = readManifest(), url = (nn, f) => `/media/music/${SLUG}/${nn}/${f}`;
let listed = 0;                     // lines of the media list that no longer stand for a file

async function stills(nn, file) {
  fs.mkdirSync(path.join(MEDIA, nn), { recursive: true });
  for (const [name, width] of [['still.webp', 1600], ['still-s.webp', 900]]) await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 76, effort: 5 }).toFile(path.join(MEDIA, nn, name));
}
const clear = (nn) => { for (const d of [path.join(PAGE, 'scenes', nn), path.join(MEDIA, nn)]) fs.rmSync(d, { recursive: true, force: true }); };
// What the media list still names of a scene that has changed or gone. (docs/MEDIA.md: the bucket keeps it until it is deleted there.)
const forget = (nn, keep = []) => { for (const k of Object.keys(manifest)) if (k.startsWith(url(nn, '')) && !keep.includes(k)) { delete manifest[k]; listed++; } };

async function takeIn(nn, dir) {
  const all = files(dir).filter((f) => SERVED.test(f)), wrong = [];
  for (const f of all.filter((f) => f.endsWith('.js'))) {
    try { execFileSync(process.execPath, ['--input-type=module', '--check'], { input: text(path.join(dir, f)), stdio: ['pipe', 'ignore', 'pipe'] }); } catch (e) { wrong.push(`${f} is not JavaScript the browser can read: ${String(e.stderr).split('\n').find((l) => /Error/.test(l))}`); }
  }
  const media = has(path.join(dir, 'media.json')) ? json(path.join(dir, 'media.json')) : {};
  for (const f of Object.keys(media)) if (!all.includes(`media/${f}`)) wrong.push(`media/${f} is in media.json and not in the folder`);
  if (!all.includes('media/still.webp')) wrong.push('media/still.webp is missing');
  if (all.includes('scene.js') && !all.includes('card.json')) wrong.push('card.json is missing');
  for (const f of all.filter((f) => f.endsWith('.js'))) for (const [, name] of text(path.join(dir, f)).matchAll(/\bjson\(\s*['"`]([\w/-]+\.json)['"`]/g)) if (!all.includes(name)) wrong.push(`${f} asks for ${name}, which is not in the folder`);
  if (wrong.length) { says.push(`${nn} NOT TAKEN: ${wrong.join('; ')}`); return false; }
  clear(nn);
  let bytes = 0;
  for (const f of all) {
    if (f === 'media/still.webp') { await stills(nn, path.join(dir, f)); continue; }
    const to = f.startsWith('media/') ? path.join(MEDIA, nn, f) : path.join(PAGE, 'scenes', nn, f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(dir, f), to);
    bytes += fs.statSync(to).size;
  }
  if (PHONE[nn]) {
    const from = at('set/page/phone', `${nn}.webp`);
    if (has(from)) await sharp(from).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 76, effort: 5 }).toFile(path.join(MEDIA, nn, 'phone.webp'));
    else says.push(`${nn}: set/page/phone/${nn}.webp is missing, phones show the scene's own still (python set/page/phone.py)`);
  }
  forget(nn, files(path.join(MEDIA, nn)).map((f) => url(nn, f)));
  if (bytes > 6.5e6) says.push(`${nn} weighs ${(bytes / 1e6).toFixed(1)} MB, the limit is 6`);
  return true;
}

for (const nn of drop) { clear(nn); forget(nn); }
for (const nn of order) {
  if (drop.includes(nn) || (only.length && !only.includes(nn))) continue;
  const dir = path.join(SCENES, nn);
  if (has(path.join(dir, 'scene.js')) || has(path.join(dir, 'media/still.webp'))) await takeIn(nn, dir);
}
if (listed) { writeManifest(manifest); says.push(`${listed} files left the media list: once that is live, delete them from the bucket (docs/MEDIA.md)`); }
const ready = (nn) => has(path.join(PAGE, 'scenes', nn, 'scene.js'));
const lies = (nn, f) => has(path.join(MEDIA, nn, f)) || !!manifest[url(nn, f)];       // here, or in R2 already
const still = (nn) => lies(nn, 'still.webp');

// ---- the kit every scene runs in, unchanged, and three.js ----
const KIT = at('scenes/shared/kit/page');
if (has(KIT)) for (const f of ['kit.js', 'notes.js', 'stage.html']) write(path.join(PAGE, f), text(path.join(KIT, f)));
else says.push('the shared kit is not there: kit.js, notes.js and stage.html stay as they are');
const three = path.join(ROOT, 'node_modules/three'), { version } = json(path.join(three, 'package.json'));
const lib = [`lib/three-${version}.module.min.js`, 'lib/addons/loaders/GLTFLoader.js', 'lib/addons/utils/BufferGeometryUtils.js', 'lib/addons/libs/meshopt_decoder.module.js'];
write(path.join(PAGE, lib[0]), text(path.join(three, 'build/three.module.min.js')));
for (const f of lib.slice(1)) write(path.join(PAGE, f), text(path.join(three, 'examples/jsm', f.slice('lib/addons/'.length))));
if (!text(path.join(PAGE, 'stage.html')).includes(lib[0])) says.push(`stage.html asks for another file than ${lib[0]}`);

// ---- what the sheet of a song says ----
const round = (x) => Math.round(x * 100) / 100;
const prompt = Object.fromEntries(order.map((nn) => [nn, text(at(`briefs/${nn}.md`)).trim()]));
function twinOf(nn) {
  const t = T[nn].twin?.nn;
  return t && { slug: slugs[t], title: T[t].title, label: prompt[t] === prompt[nn] ? 'Same prompt' : 'Same idea, another prompt' };
}
// Words that are heard come from notes.json, with the second of every line; words nobody sings come from the card.
function wordsOf(card, notes) {
  const w = card?.words;
  if (!w) return undefined;
  const lines = w.kind === 'heard' ? (notes?.lines ?? []).map((l) => ({ t: round(l.words[0][0]), end: round(l.words.at(-1)[1]), who: l.who, text: l.text, en: l.en, lang: l.lang })) : w.lines ?? [];
  return { kind: w.kind, lang: w.lang, note: w.note, lines };
}
const songs = [];
for (const row of S.songs) {
  const { nn } = row, t = T[nn], j = json(at(`songs/${nn}/song.json`)), home = path.join(PAGE, 'scenes', nn);
  const card = has(path.join(home, 'card.json')) ? json(path.join(home, 'card.json')) : null;
  const notes = has(path.join(home, 'notes.json')) ? json(path.join(home, 'notes.json')) : null;
  const first = titled(t.unique).split(/(?<=[.!?][”"]?)\s/)[0];
  const length = round(row.duration ?? j.length_s);
  songs.push({
    nn, slug: slugs[nn], title: t.title, genre: t.genre, about: card?.about ?? first, at: round(row.at), end: round(row.end), join: row.join ?? null, until: row.until, map: row.map, plays: row.plays, length,
    ...(ready(nn) ? { scene: 1 } : {}), ...(still(nn) ? { still: 1, focus: card?.still?.focus ?? [.5, .5] } : {}),
    ...(PHONE[nn] && lies(nn, 'phone.webp') ? { phone: PHONE[nn].focus } : {}),
  });
  write(path.join(PAGE, 'songs', `${nn}.json`), JSON.stringify({
    unique: titled(t.unique), from: titled(t.from), made: titled(t.made), tested: titled(t.tested), way: titled(t.way), by: titled(t.by), twin: twinOf(nn),
    line: titled(row.line) || undefined, words: wordsOf(card, notes), picture: card?.picture && { shows: card.picture.shows, made: card.picture.made, by: card.picture.by },
    borrowed: card?.credits?.length ? card.credits.map(({ what, by, url }) => ({ what, by, url })) : undefined,
    sounds: soundsOf(nn, j), beside: beside(nn) || undefined, prompt: prompt[nn],
  }, null, 1) + '\n');
}
write(path.join(PAGE, 'common.md'), text(at('set/page/common.txt')).trim() + '\n');
write(path.join(PAGE, 'set.js'), `// Written by scripts/music/${SLUG}.mjs. at, end, join, map: seconds of the set; map = [second of the set, second of the song, speed]; plays: the stretches of the song the set uses.\nexport default ${JSON.stringify({ duration: S.seconds, sound: `/media/music/${SLUG}.mp3`, coda: S.coda ?? null, songs: 0 }).replace('"songs":0', `"songs":[\n${songs.map((s) => JSON.stringify(s)).join(',\n')}\n]`)};\n`);

// The addresses of the songs, for carry-on.js: a running set stands still when one of them is opened.
const index = path.join(PAGE, 'index.html'), html = text(index), quiet = Object.values(slugs).map((s) => `#${s}`).join(' ');
if (!/data-quiet="[^"]*"/.test(html)) throw new Error('index.html has lost its data-quiet');
write(index, html.replace(/data-quiet="[^"]*"/, `data-quiet="${quiet}"`));

// The music page and the tea room know how long the set is, and the music page where each song starts. Its strip has
// little room, so what stands in brackets behind a title is left out there.
const change = (file, line, into) => {
  const now = text(file);
  if (!line.test(now)) throw new Error(`${path.basename(file)} has lost its line for this set`);
  write(file, now.replace(line, into));
};
const parts = songs.map((s) => [Math.round(s.at * 100) / 100, s.title.replace(/\s*\([^)]*\)$/, '')]);
change(path.join(ROOT, 'src/data/music.json'), new RegExp(`("page": "/labs/${SLUG}/".*?"duration": )[\\d.]+(.*?"movements": )\\[.*\\](?=\\},?\\r?\\n)`), (_, a, b) => `${a}${S.seconds}${b}${JSON.stringify(parts).replaceAll('],[', '], [').replaceAll(',"', ', "')}`);
change(path.join(ROOT, 'public/tea-room/collections.js'), new RegExp(`(\\["[^"]*", )\\d+(, "/labs/${SLUG}/")`), (_, a, b) => `${a}${Math.round(S.seconds)}${b}`);

// ---- the sound ----
if (given('sound')) {
  fs.mkdirSync(MEDIA, { recursive: true });
  fs.copyFileSync(path.resolve(given('sound')), path.join(SOUND, `${SLUG}.mp3`));
  for (const nn of order) fs.copyFileSync(at(`songs/${nn}/out/song.mp3`), path.join(MEDIA, `${nn}.mp3`));
}

const living = songs.filter((s) => s.scene).map((s) => s.nn), weight = files(PAGE).reduce((n, f) => n + fs.statSync(path.join(PAGE, f)).size, 0);
console.log(`${songs.length} songs, ${Math.floor(S.seconds / 60)}:${String(Math.round(S.seconds % 60)).padStart(2, '0')}. Scenes: ${living.join(' ') || 'none'}. Without: ${songs.length - living.length}. In git: ${(weight / 1e6).toFixed(1)} MB. For R2: ${(files(MEDIA).reduce((n, f) => n + fs.statSync(path.join(MEDIA, f)).size, 0) / 1e6).toFixed(1)} MB.`);
for (const s of says) console.log('  ' + s);
if (args.includes('--sounds')) for (const { nn } of songs) for (const x of json(path.join(PAGE, 'songs', `${nn}.json`)).sounds) console.log(nn, x.what, ' | ', x.from);
