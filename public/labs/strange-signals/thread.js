/* Curated from the chronology and language notes. Cue times identify reference frames. */
window.installThreads=()=>{
  if (document.getElementById('ss-reruns')) return;
  const films=new Map((window.folios||[]).filter(f=>f && Number.isInteger(f.i) && /^[\w-]{11}$/.test(f.id)).map(f=>[f.i,f]));
  if (!films.size) return;
  const stories=[
  {
    "slug": "walk",
    "label": "The credits",
    "title": "Somebody stole the ground.",
    "deck": "Nyori, a boy big enough to hurt a friend by accident, finally has a friend to walk home with. Watch what happens once you learn the route.",
    "points": [
      [
        52,
        610,
        "A place beside him",
        "Tiny Debisu gets the blue sky to himself. Then the two boys share the picture. Nyori had been afraid even to offer a high five."
      ],
      [
        44,
        290,
        "Finding the same speed",
        "Look at the difference in stride. The boys get a turn each, then run together. A dog-walking short had rehearsed this ending four months earlier."
      ],
      [
        40,
        155,
        "Too early for home",
        "Episode three. The job is done. The credits start. Someone wonders where they’re walking and the scenery vanishes. Their feet carry them straight into the next fight."
      ]
    ],
    "ending": "That bit of reusable animation has become a place where you expect the boys to be safe. A fan called Mocchiri knew the lineup so well they used a classroom whiteboard to estimate the boys’ heights.",
    "source": [
      "Mocchiri’s measurements",
      "https://note.com/mochihira_/n/n4d3399d2e809"
    ]
  },
  {
    "slug": "hens",
    "label": "Three hens",
    "title": "The chorus gets another booking.",
    "deck": "The channel’s singing “big sister” keeps announcing her debut. There’s an easier way to recognize the act than studying her changing face.",
    "points": [
      [
        100,
        91,
        "A triangle",
        "Three hens run among the planets. Even the lettering has to squeeze between their feet."
      ],
      [
        71,
        178,
        "A circle",
        "A jailbreak this time. The singer has a collar to contend with. The hens can go wherever they please, orbiting the picture of a sound wave."
      ],
      [
        61,
        260,
        "A straight line",
        "After an excursion into a mathematical pattern called the Mandelbrot set, we’re back among the stars. The hens have learned a new formation."
      ]
    ],
    "ending": "A second time, they’re familiar. A third time, you’re pleased for them. They even get work outside the act, running alongside Ajotto, the fish-headed athlete.",
    "source": null,
    "extra": [
      90,
      39,
      "The guest appearance"
    ]
  },
  {
    "slug": "promise",
    "label": "A promise",
    "title": "Who was the ruler’s friend?",
    "deck": "Two gestures, three years apart. A school comedy and a political satire start to look like parts of one story.",
    "points": [
      [
        52,
        25,
        "The first meeting",
        "Nyori folds himself nearly in half to introduce himself to Debisu. Even down here he towers over his classmate."
      ],
      [
        36,
        205,
        "The price of freedom",
        "A regime awards points for human rights. A promise to a friend has kept at least the appearance of freedom alive. In 2022 manga artist Yun Kōga wondered who the friend could be."
      ],
      [
        22,
        345,
        "The same bend",
        "In 2023 Nyori learns he’s being trained to remove alien invaders. Faced with a little dark visitor who resembles the ruler, he asks whether it needs help."
      ]
    ],
    "ending": "Perhaps the ruler owes the boy a favor. The friend is never named. What hurts is how easily the boy offers a stranger the kindness he once found so difficult to show a classmate.",
    "source": [
      "Yun Kōga’s original question",
      "https://note.com/kouga_yun/n/nccfe317c141d"
    ]
  },
  {
    "slug": "debut",
    "label": "First uploads",
    "title": "A thousand subscribers on day one.",
    "deck": "Look for 初投稿, hatsutōkō, “first post.” It’s an unusually reliable sign that you’ve come to the right channel.",
    "points": [
      [
        109,
        17,
        "First means first",
        "A horoscope ranks Sagittarius third on a patch of carpet. A tiny homemade television show has every reason to call itself a debut."
      ],
      [
        96,
        64,
        "A newcomer with upgrades",
        "Ajotto, the fish-headed host, lists improvements to his voice recording and model. His description offers a loophole. Start over in a fresh frame of mind and it counts."
      ],
      [
        74,
        22,
        "A birthday for the audience",
        "A new presenter takes the congratulations. The title celebrates reaching a thousand subscribers and announces another first post."
      ]
    ],
    "ending": "The performer can begin again as often as he likes. The people who stayed through every reinvention get to keep count.",
    "source": null,
    "extra": [
      94,
      88,
      "Where the name Barbapapa appears"
    ]
  },
  {
    "slug": "robot",
    "label": "The little robot",
    "title": "Whose face is that on the ground?",
    "deck": "One fan, Hamusō, passed along a lovely description of the library film. It feels like joining a series at episode seven. A year’s worth of uploads offers a possible beginning.",
    "points": [
      [
        12,
        20,
        "Look below the sword carrier",
        "Two machines in a library. The white one has long pieces hanging down at the sides. The folding fan appears above a smaller face. Remember the two lights."
      ],
      [
        8,
        168,
        "A second silhouette",
        "A blue fighter has been tormenting a captive who can regenerate. Now a white figure with those long side pieces is down there too. What brought them together?"
      ],
      [
        2,
        198,
        "The last shot",
        "A blue figure has bowed its head. Now there’s a metal ball with two bright eyes and a straight mouth. No clear view of a fan. The captions suggest a birth."
      ]
    ],
    "ending": "If you recognize the face, a goodbye might also be a first meeting. That’s a possible order for these scenes. The films leave both the identity of the sphere and the subject of that last line open.",
    "source": [
      "Hamusō’s diary",
      "https://note.com/moral_crane4907/n/n5e0481ecd274"
    ]
  },
  {
    "slug": "teto",
    "label": "Teto’s curls",
    "title": "How little red do you need?",
    "deck": "Kasane Teto is a virtual singer. Across three videos the artist keeps changing how much of the picture she gets to occupy.",
    "points": [
      [
        15,
        50,
        "A face in a crowd",
        "A file of crocodile snouts stretches into the distance. The way to find the star is to look for two red spirals."
      ],
      [
        11,
        6,
        "Hair with joints",
        "Follow the curls out to the ball joints. Now look for the tiny boots. The very thing that helped you find the dancer has almost swallowed her."
      ],
      [
        1,
        154,
        "One eye",
        "After two years of recognizing her from a distance, you’re almost nose to nose. A red eye is enough."
      ]
    ],
    "ending": "Onstage the songs can meet other old friends. Concertgoer Sarasara Makura remembers hearing the crocodile number mixed with the 2020 park tune at Wall & Wall.",
    "source": [
      "Sarasara Makura’s set list",
      "https://note.com/sarasara_makura/n/n815603e57e3a"
    ]
  }
];
  const words=[
  {
    "slug": "air",
    "label": "The letter",
    "title": "An insult, read out twice.",
    "deck": "The Communist children’s show borrows a familiar ritual. A presenter thanks a viewer for sending in a drawing. A fan transcription preserves the sting.",
    "points": [
      [
        42,
        6,
        "やや左側にかたよった",
        "Yaya hidarigawa ni katayotta",
        "A little too far to the left",
        "In the title",
        "Katayotta means lopsided. Four children bunch up on the left. Then Stalin appears in the drawing and the same word suggests political bias. Yaya means “slightly.” Quite an understatement."
      ],
      [
        42,
        38,
        "南樺太",
        "Minami-Karafuto",
        "South Sakhalin",
        "The address",
        "An eight-year-old writes from a city named after southern Sakhalin. The girl in green is a classmate planning to defect. The picture shows her being reported. The host praises the drawing.",
        [
          "Fan transcription",
          "https://wikiwiki.jp/papa-kakeru/%E3%82%84%E3%82%84%E5%B7%A6%E5%81%B4%E3%81%AB%E3%81%8B%E3%81%9F%E3%82%88%E3%81%A3%E3%81%9F%E6%95%99%E8%82%B2%E7%95%AA%E7%B5%84"
        ]
      ],
      [
        42,
        49,
        "かかってこいや当局",
        "Kakatte koi ya, tōkyoku",
        "Come and get me, you lot in charge!",
        "The pen name",
        "The signature calls the leader an idiot, then picks a playground fight with the authorities. The presenter reads it introducing the picture and repeats it in thanks. Good manners earn the insult another airing.",
        [
          "The letter in Japanese",
          "https://wikiwiki.jp/papa-kakeru/%E3%82%84%E3%82%84%E5%B7%A6%E5%81%B4%E3%81%AB%E3%81%8B%E3%81%9F%E3%82%88%E3%81%A3%E3%81%9F%E6%95%99%E8%82%B2%E7%95%AA%E7%B5%84"
        ]
      ]
    ]
  },
  {
    "slug": "jai",
    "label": "Jai Ball",
    "title": "The eyelid of battle.",
    "deck": "The announcer introduces a high school musical. The court, scoreboard and lethal-looking shots make a convincing case for sport. Three words give the show away.",
    "points": [
      [
        31,
        16,
        "戦いのまぶた",
        "Tatakai no mabuta",
        "The eyelid of battle",
        "The opening call",
        "A battle starts by opening the cover on a gun’s priming pan, hibuta. A show starts with a curtain dropping. Barbapapa told r-906 he got the word wrong, looked it up and kept the accidental eyelid, mabuta.",
        [
          "The creator in plug+",
          "https://plugplus.rittor-music.co.jp/learning/interview/r-906barbapapa/"
        ]
      ],
      [
        31,
        164,
        "右肩屈伸",
        "Migikata kusshin",
        "Right Shoulder Flex and Stretch",
        "On the fan roster",
        "Red is guarding the wrong opponent. Look for the player who keeps warming up one shoulder. His name reads like an exercise instruction. He’s the one about to fire the cannon.",
        [
          "Fan play-by-play",
          "https://note.com/neutrinohh/n/n70c16659516f"
        ]
      ],
      [
        31,
        218,
        "公演",
        "Kōen",
        "A public performance",
        "The championship billing",
        "Kōen belongs on a theater poster. The fruit score breaks apart and all four players line up together. Why wait for a winner when you can applaud the whole cast?",
        [
          "A fan follows the commentary",
          "https://note.com/neutrinohh/n/n70c16659516f"
        ]
      ]
    ]
  },
  {
    "slug": "title",
    "label": "Talking to you",
    "title": "You’re in the title.",
    "deck": "Japanese can invite you into a conversation without ever saying “you.” Then it can make you responsible for what you just saw.",
    "points": [
      [
        7,
        18,
        "使ってなくない？",
        "Tsukatte nakunai?",
        "You play games in dreams without a controller, right?",
        "A question in the title",
        "Tsukatte nai says you aren’t using one. The extra turn at the end asks you to agree. Watching the dreamer navigate between ice and fire, you may already be trying to steer him."
      ],
      [
        7,
        264,
        "コントローラー",
        "Kontorōrā",
        "Controller",
        "The title comes back to haunt you",
        "A Japanese viewer hears the guard reproaching the person behind the camera before the faces crowd in. If that’s us, what button could we possibly have pressed to save him?",
        [
          "A viewer’s reading",
          "https://note.com/sutorau/n/n662c090fc5b2"
        ]
      ],
      [
        11,
        6,
        "物足りなくない？て言え",
        "Monotarinakunai? Te ie",
        "Say “Doesn’t Hetchiresu leave you wanting more?”",
        "A question with an order attached",
        "This time, keep reading past the question mark. Te gathers up the whole question as a quotation. Ie orders you to say it. The virtual singer Kasane Teto has barely started and you already have a speaking part."
      ]
    ]
  },
  {
    "slug": "fish",
    "label": "Fish or snack?",
    "title": "The jokes your ears can miss.",
    "deck": "One spelling gives a star his hairstyle. Another puts a fish on a bodybuilder. The last one invents an entire sport.",
    "points": [
      [
        35,
        6,
        "時代の肴",
        "Jidai no sakana",
        "The times give us plenty to chew over",
        "The song title",
        "Sakana can be 魚, fish, or 肴, something to enjoy with a drink. A good story qualifies. Grandpa’s towering hair looks like fried shrimp. Imagine the day he can tell the kid that story over a drink."
      ],
      [
        96,
        20,
        "アジョット",
        "Ajotto",
        "Ajotto, one beat away from Pidgeot",
        "The presenter’s name",
        "His description says he evolved from Pidgey, a Pokémon. Its final evolution is called Pijotto in Japanese. Change pi to a. The first two characters now look like アジ, horse mackerel, until the small ョ turns ji into jo."
      ],
      [
        25,
        68,
        "奏行・演走",
        "Sōkō, ensō",
        "Driving and playing music",
        "The racing rules",
        "Start with 走行, driving, and 演奏, performing music. Trade 走 and 奏. Both sound like sō here, so the swap is invisible aloud. On this road a driver can tune a machine with an equalizer."
      ]
    ]
  },
  {
    "slug": "names",
    "label": "Familiar faces",
    "title": "A name can be a stage direction.",
    "deck": "A spelling mistake gets a reprise, a rival hides a countdown, and a very confident villain starts to sound desperate.",
    "points": [
      [
        100,
        91,
        "歌のおねいさんごっこ",
        "Uta no oneisan gokko",
        "Playing at being the singing lady on children’s TV",
        "The title of a debut",
        "Gokko means make-believe, as in playing doctor. Here the job is leading a singalong. The unusual い in place of the second え in おねえさん survives three debuts. So do the chickens."
      ],
      [
        44,
        45,
        "九・八・七",
        "Kyū, hachi, nana",
        "Nine, eight, seven",
        "A rival’s name in the description",
        "The boy with the narrow crest of hair wants to know whether Nyori remembers him. Read every other character of 九重八木七男, starting with the first, and you get a handy countdown."
      ],
      [
        8,
        98,
        "ほんま",
        "Honma",
        "I mean it, honest",
        "In the captions",
        "Honma is a familiar Kansai way of saying “really.” A captive is trying to persuade his opponent that his body can regenerate. The better he explains it, the more reason she has to hit him again."
      ]
    ]
  },
  {
    "slug": "cards",
    "label": "Tiny captions",
    "title": "A lot of work for very few words.",
    "deck": "A TV prompt, a comedy catchphrase and a vanity credit all take turns stealing the frame.",
    "points": [
      [
        35,
        68,
        "何か一言",
        "Nanika hitokoto",
        "Care to say a few words?",
        "Behind the singer",
        "Hitokoto is literally one word. Here the little request takes up the space usually reserved for the star’s name. The song captions squeeze along the bottom."
      ],
      [
        106,
        79,
        "35億",
        "Sanjūgo oku",
        "Three and a half billion",
        "A joke on the final card",
        "An oku is a hundred million. Comedian Buruzon Chiemi used the song Dirty Work to console anyone pining for one man by counting the alternatives. An acoustic cover can deliver the same advice with just this number.",
        [
          "A listener remembers the routine",
          "https://note.com/note_cdiem/n/n55cfc0fa3865"
        ]
      ],
      [
        108,
        70,
        "俺",
        "Ore",
        "Me",
        "In the credits",
        "An infant Buddha claims his unique place in the universe. Then identical stone heads cover a hillside. In the credits the grand first person shrinks to the casual ore. Who did the music, pictures and editing? One guy really can claim the lot.",
        [
          "On the opening gesture",
          "https://note.com/kandou/n/n69ce63b05c48"
        ]
      ]
    ]
  }
];
  const source=pair=>pair && /^https:\/\//.test(pair[1])?`<a href="${esc(pair[1])}" target="_blank" rel="noopener noreferrer">${esc(pair[0])} ↗</a>`:'';
  const cue=(i,t)=>{
    const f=films.get(i);
    if (!f || t<0 || (f.duration && t>=f.duration)) return '';
    const idx=(f.shots||[]).findIndex(s=>s[0]===t);
    const thanks=i===42 && t===49;
    const key=thanks?'school6':f.plates?.[idx];
    const url=key && /^[\w-]+$/.test(key)?window.plates?.[key] || (window.assetRoot||'')+'stills/'+key+'.webp':'';
    const label=thanks?'The host thanks the sender by name.':f.shots[idx]?.[1];
    const img=url && !/^\s*javascript:/i.test(url)?`<img alt="${esc(label||f.title)}" loading="lazy" width="320" height="180" src="${esc(url)}">`:'';
    const start=f.duration?Math.max(0,Math.min(t,f.duration-9)):t;
    return `<button class="ss-cue" ${clickplay(f.id,start,18)} aria-label="Play ${esc(f.title)} from ${clock(start)}">${img}<span>▶ ${clock(start)}</span></button>
      <a class="ss-film" href="#video-${f.id}">${esc(f.title)} ↗</a>`;
  };
  const routes=new Map();
  function mount(parent,id,prefix,data,eyebrow,language) {
    const target=document.querySelector(parent);
    if (!target) return;
    const root=document.createElement('div');
    root.id=id;root.className='ss-thread'+(language?' ss-words':'');
    target.appendChild(root);
    const key=row=>prefix+'-'+row.slug;
    root.innerHTML=`<div class="ss-kicker mono">${eyebrow}</div>
      <div class="ss-modes" role="group" aria-label="${eyebrow}">${data.map(row=>`<a href="#${key(row)}">${esc(row.label)}</a>`).join('')}</div>
      <div class="ss-selection" aria-live="polite"></div>`;
    const panel=root.querySelector('.ss-selection'),menu=[...root.querySelectorAll('.ss-modes a')];
    function draw(row,move){
      const n=data.indexOf(row);
      menu.forEach((a,j)=>a.setAttribute('aria-current',String(j===n)));
      const next=data[(n+1)%data.length];
      panel.innerHTML=`<div class="ss-top"><h3 tabindex="-1">${esc(row.title)}</h3><p>${esc(row.deck)}</p></div>
      <div class="ss-triptych">${row.points.map(([i,t,h,text,en,context,explanation,ref],j)=>{
        const year=String(films.get(i)?.date||'').slice(0,4);
        return `<div class="ss-cell">
          <div class="ss-step mono"><b>${pad(j+1)}</b> ${language?esc(context):esc(year)}</div>
          <div class="ss-shot">${cue(i,t)}</div>
          <div class="ss-copy">${language?`<div class="ss-jp" lang="ja">${esc(h)}</div><div class="ss-roman" lang="ja-Latn">${esc(text)}</div><i>${esc(en)}</i>`:`<h4>${esc(h)}</h4>`}
          <p>${esc(explanation||text)}</p>${source(ref)}</div>
        </div>`;
      }).join('')}</div>
      <div class="ss-out">${row.ending?`<div><p>${esc(row.ending)}</p>${source(row.source)}
        ${row.extra && films.has(row.extra[0])?`<a href="#video-${films.get(row.extra[0]).id}~t${row.extra[1]}">${esc(row.extra[2])} ↗</a>`:''}</div>`:
      '<div class="ss-timing">Loose translations. The clips give context for titles, captions and dialogue. Timing is approximate.</div>'}
      <a class="ss-next" href="#${key(next)}">Next · ${esc(next.label)} →</a></div>`;
      if (move) {
        panel.querySelector('h3').focus({preventScroll:true});
        root.scrollIntoView({block:'start'});
      }
    }
    for(const row of data){
      routes.set(key(row),()=>draw(row,true));
      if(typeof items!=='undefined')items.push([key(row),row.title,[row.deck,row.ending,...row.points.flatMap(([i,t,...copy])=>[films.get(i)?.title,...copy.filter(s=>typeof s==='string')])].join(' ')]);
    }
    draw(data[0],false);
  }
  mount('#connections','ss-reruns','callback',stories,'Watch for the return',false);
  mount('#lyrics > .wrap','ss-wordplay','wordplay',words,'In the Japanese',true);
  const before=window.goDeep;
  window.goDeep=hash=>routes.has(hash)?routes.get(hash)():before?.(hash);
};

