(() => {
  'use strict';
  window.installVoices = function installVoices() {
    if (!Array.isArray(window.folios) || typeof clickplay !== 'function') return;
    const films = new Map(window.folios.filter(f => f && typeof f.id === 'string' &&
      /^[A-Za-z0-9_-]{11}$/.test(f.id)).map(f => [f.i, f]));
    function el(tag, cls, ...children) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      node.append(...children);
      return node;
    }
    const p = (...parts) => el('p', '', ...parts);
    function film(i, label) {
      const f = films.get(i);
      if (!f) return label;
      const a = el('a', '', label);
      a.href = '#video-' + f.id;
      return a;
    }
    function source(label, url) {
      const a = el('a', '', label + ' ↗');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    }
    function cue(i, t, label) {
      const f = films.get(i);
      if (!Array.isArray(f?.shots) || !f.shots.some(s => s?.[0] === t) ||
          !Number.isFinite(f.duration) || f.duration <= t) return '';
      const time = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
      const b = el('button', 'vs-play', el('span', '', '▶ ' + time), label);
      b.type = 'button';
      const attrs = clickplay(f.id, t, Math.min(12, f.duration - t));
      for (const [, name, value] of attrs.matchAll(/data-(film|t|d)="([\w-]+)"/g)) {
        b.dataset[name] = value;
      }
      return b;
    }
    function page(title, paragraphs, clips, sources) {
      return el('div', 'vs-page',
        el('div', 'vs-copy', el('strong', 'vs-title', title), ...paragraphs),
        el('div', 'vs-margin', ...clips, el('div', 'vs-sources', ...sources)));
    }
    function insert(target, label, build) {
      const host = document.querySelector(target);
      if (!host || host.querySelector(':scope > .vs-fold')) return;
      const fold = el('details', 'vs-fold', el('summary', '', label));
      build(fold);
      host.append(fold);
    }
    insert('#desk > .wrap', 'Backstage / Whatever happened to Ham Sausage?', fold => {
      fold.append(page('A name to hide behind', [
        p('In an attendee’s account of a June 2023 Q&A, Barbapapa remembers proudly showing people his first upload. They piled on the dislikes. Hoping they’d never find the channel again, he changed its name from Ham Sausage to Barbapapa on a whim.'),
        p('That gives an old joke a lovely twist. In ', film(94, 'a 2018 appeal for names'), ', Ajotto, the fish-headed host, asks his hundred subscribers for ideas. There’s “Barbapapa” floating between his hands. The film never tells us whether anyone in the audience suggested it.'),
        p('Barbapapa’s favorite parts of making a film were dreaming it up and finishing it. In between, he once allowed a week each for music, building 3D models, animation and turning the scenes into finished frames. By the time of the talk, that timetable was already slipping.'),
        p('Working alone, he’d look up a technique, try it and hunt for another if it failed. Asked how he got the perspective right in one scene, he put it down to practice and a good eye. For the running form in ', film(31, 'Jai Ball'), ', the former school distance runner had a particular sprinter in mind. Usain Bolt.')
      ], [cue(94, 88, 'The name between his hands'), cue(31, 94, 'Masaoka in full stride')],
      [source('An attendee’s Q&A notes in Japanese', 'https://note.com/45me_yab/n/nbda73c01d6bd')]));
    });
    insert('#community', 'Four short reads / From the snack drawer to the dance floor', fold => {
      const stories = [
        ['Snack time', page('I’ll have this one!', [
          p('How do you choose a snack when you’ve just conquered Earth? Manga artist Yun Kōga had the delivery down pat. She’d memorized lines from ', film(36, 'the new ruler’s first press conference'), ', including the delighted cry that goes with picking out a microphone.'),
          p('Watch what happens to the dozens of runners-up. The ruler drives them straight into the floor. Kōga writes that she borrowed the line for snack time, earning a cool look from Noda and a reminder that hardly anybody else would get the joke.'),
          p('Imagine being the one other person at the table who does.')
        ], [cue(36, 25, 'One microphone, please')],
        [source('Yun Kōga’s essay', 'https://note.com/kouga_yun/n/nccfe317c141d')])],
        ['Two musicians', page('You know that song I love?', [
          p('Barbapapa told music producer r-906 how much he liked “Strange Phone Call” (怪電話). Even before the singing starts, he said, there’s enough going on for the music to stand on its own on a dance floor.'),
          p('Then came a surprise. Part of the inspiration for that very song came from ', film(27, 'The Creators Make Their Move'), '. The producer had been trying to fit in as many little pleasures as Barbapapa managed there, from the snap of the bass to the electronic sounds around it.'),
          p('There was more. The producer first discovered a style of music called phonk in ', film(25, 'Motor Synthecycle Racing Battle'), '. The race made r-906 want to try it out on “Voidroid” (ボイドロイド).')
        ], [cue(27, 80, 'A hand above the city'), cue(25, 122, 'Sideways under the moon')],
        [source('The two compare notes in plug+', 'https://plugplus.rittor-music.co.jp/learning/interview/r-906barbapapa/')])],
        ['In the crowd', page('Look who’s behind the curtain', [
          p('In ', film(30, 'The Wrong Celebrity Comes Back to School'), ', a guest threatens the children with a piece of wood, then asks what they’d do if somebody threatened them with a piece of wood.'),
          p('At an April 2026 show, a fan writing as Sarasara Makura sang along and shouted the bit about dental braces. On the way out, who should peek through a curtain opposite the drinks counter but Barbapapa? The fan told him it was their favorite song and suggested he too would make a terrible school guest. By the fan’s account, he reckoned he’d just about pass.'),
          p('In September the same fan admitted defeat on ', film(11, 'virtual singer Kasane Teto’s chorus'), '. Another concertgoer wished they’d brought a glow stick and was surprised by how many people near the front stood perfectly still.')
        ], [cue(30, 68, 'A find from the art room'), cue(11, 52, 'Teto’s tiny yellow stage')],
        [source('April diary', 'https://note.com/sarasara_makura/n/nd2486b00c007'),
         source('September diary', 'https://note.com/sarasara_makura/n/n815603e57e3a'),
         source('Another view from the crowd', 'https://note.com/otsukare_san/n/n7b5aaf92fc56')])],
        ['Job hunting', page('Does the job come with housing?', [
          p('It comes with a housing allowance. By the time the recruiter in ', film(46, 'Now Hiring at the Death Game Factory'), ' gets around to the part where you might die, you’ve had ample time to study the benefits. Now pick a button. Red, blue or green?'),
          p('The Japanese title addresses students graduating in 2027. Imagine getting this invitation in 2021, when the film came out. You’d have six years to think it over.'),
          p('In the video description, Barbapapa asks how a job hunter can tell a decent employer from one that exploits its workers. That choice, he suggests, is itself a game of survival. I keep thinking about the one question those eleven minutes of helpful slides leave unanswered. Would I be safe here?'),
          p('For another risky first job, follow ', film(22, 'schoolboy Nyori and his friend Debisu'), ' on an internship with an assassination service.')
        ], [cue(46, 140, 'Follow the arrows'), cue(46, 670, 'Time to choose')],
        [source('Barbapapa’s video description', 'https://www.youtube.com/watch?v=gRxAfgOu7lI')])]
      ];
      const choices = el('div', 'vs-choices');
      choices.setAttribute('role', 'group');
      choices.setAttribute('aria-label', 'Choose a story');
      fold.append(choices);
      stories.forEach(([name, article], i) => {
        const button = el('button', '', name);
        button.type = 'button';
        article.id = 'vs-story-' + i;
        button.setAttribute('aria-controls', article.id);
        button.setAttribute('aria-pressed', String(i === 0));
        article.hidden = i !== 0;
        button.addEventListener('click', () => {
          stories.forEach(([, panel], j) => {
            panel.hidden = i !== j;
            choices.children[j].setAttribute('aria-pressed', String(i === j));
          });
        });
        choices.append(button);
        fold.append(article);
      });
    });
  };
})();
