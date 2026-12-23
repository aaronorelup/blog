// The board in the lobby: every recording in the building, with its floor, in white letters on black felt. It is made
// from the page's own play buttons the first time somebody asks, so a new release needs no line here. A part of a set
// can be looked up too, and starts there.
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘']/g, '').toLowerCase();

// pick(file, t): play this, from here. visit(element): only go there.
export function directory(house, pick, visit) {
  let board, rows, count;

  function row(floor, title, { style, length, find = '', parts = [], file }, go) {
    const line = document.createElement('li');
    const button = line.appendChild(document.createElement('button'));
    const add = (tag, text, to = button) => { const el = to.appendChild(document.createElement(tag)); el.textContent = text; return el; };
    button.type = 'button';
    add('b', floor);
    const part = add('i', '', add('span', title));
    if (style) add('small', style);
    add('time', length ?? '');
    const made = { line, button, file, part, words: plain(`${title} ${style ?? ''} ${floor} ${find}`), parts, at: null };
    button.addEventListener('click', () => { board.close(); go(made.at?.at); });
    return made;
  }

  function build() {
    board = document.createElement('dialog');
    board.className = 'directory';
    board.setAttribute('aria-label', 'Directory');
    board.innerHTML = '<header><h2>Directory</h2><input type="search" aria-label="Find a song" placeholder="Find a song or a part" autocomplete="off" enterkeyhint="go"><button type="button" aria-label="Close directory">×</button></header><p class="unseen" role="status"></p><p hidden>Nobody by that name lives here.</p><ol></ol>';
    count = board.querySelector('[role=status]');
    const songs = [...house.querySelectorAll('.mu-play')].map((link) => {
      const floor = link.closest('.floor'), set = link.closest('.mu-set');
      return row(floor.dataset.floor, link.dataset.title, {
        file: link.pathname,
        style: link.querySelector('.mu-style')?.textContent,
        length: (set?.querySelector('.mu-kicker') ?? link.closest('article')?.querySelector('time') ?? link.querySelector('time'))
          ?.textContent.match(/\d+:\d\d/g)?.pop(),
        find: floor.closest('#sets') ? 'dj set' : floor.querySelector('h2')?.textContent,
        parts: [...set?.querySelectorAll('.part') ?? []].map((el) => ({ at: Number(el.dataset.at), name: el.dataset.name, words: plain(el.dataset.name) })),
      }, (t) => pick(link.pathname, t));
    });
    // A film's song that is nowhere else in the building is at the cinema.
    const films = [...house.querySelectorAll('.reel')].filter((reel) => !songs.some((s) => s.button.querySelector('span').firstChild.data === reel.querySelector('h3').textContent))
      .map((reel) => row(reel.closest('.floor').dataset.floor, reel.querySelector('h3').textContent, { style: 'Music video', find: 'films cinema' }, () => {
        reel.parentElement.scrollLeft = reel.offsetLeft - 20;
        reel.querySelector('.ticket').focus({ preventScroll: true });   // and its film is on the screen
        visit(reel);
      }));
    rows = [...songs, ...films];
    const above = rows.findIndex((r) => r.button.firstChild.textContent === '1');   // floors run down the board
    if (films.length && above > 0) rows.splice(above, 0, ...rows.splice(-films.length));
    board.querySelector('ol').append(...rows.map((r) => r.line));

    const find = board.querySelector('input');
    find.addEventListener('input', () => {
      const words = plain(find.value).split(/\s+/).filter(Boolean);
      const holds = (text) => words.every((w) => text.includes(w));
      let found = 0;
      for (const r of rows) {
        const whole = holds(r.words);
        r.at = whole ? null : r.parts.find((p) => holds(`${r.words} ${p.words}`)) ?? null;
        r.part.textContent = r.at?.name ?? '';
        found += !(r.line.hidden = !whole && !r.at);
      }
      count.nextElementSibling.hidden = found > 0;
      count.textContent = !words.length ? '' : found === 1 ? '1 song' : `${found || 'No'} songs`;
    });
    find.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !find.value.trim()) return;
      e.preventDefault();
      const left = rows.filter((r) => !r.line.hidden);
      (left.find((r) => !r.at) ?? left[0])?.button.click();   // a song by this name before a part by this name
    });
    board.addEventListener('close', () => { find.value = ''; find.dispatchEvent(new Event('input')); });
    board.querySelector('header button').addEventListener('click', () => board.close());
    board.addEventListener('click', (e) => { if (e.target === board) board.close(); });
    // On a phone the search box would bring the keyboard up over the board.
    if (matchMedia('(pointer:coarse)').matches) { board.tabIndex = -1; board.autofocus = true; }
    house.append(board);
  }

  return {
    open(file) {
      if (!board) build();
      for (const { button, file: mine } of rows) {
        const on = !!file && mine === file;
        button.classList.toggle('is-playing', on);
        if (on) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
      }
      board.showModal();
      if (board.autofocus) board.focus();
    },
  };
}
