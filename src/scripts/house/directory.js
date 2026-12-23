// The board in the lobby: every recording in the building, with its floor, in white letters on black felt. It is made
// from the page's own play buttons the first time somebody asks, so a new release needs no line here.
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function directory(house, play) {
  let board, rows;

  function build() {
    board = document.createElement('dialog');
    board.className = 'directory';
    board.setAttribute('aria-label', 'Directory');
    board.innerHTML = '<header><h2>Directory</h2><input type="search" aria-label="Find a song" placeholder="Find a song" autocomplete="off"><button type="button" aria-label="Close directory">×</button></header><ol></ol><p hidden>Nobody by that name lives here.</p>';
    const list = board.querySelector('ol');
    rows = [...house.querySelectorAll('.mu-play')].map((link) => {
      const floor = link.closest('.floor').dataset.floor;
      const line = document.createElement('li');
      const button = line.appendChild(document.createElement('button'));
      const add = (tag, text) => { button.appendChild(document.createElement(tag)).textContent = text; };
      const style = link.querySelector('.mu-style')?.textContent;
      button.type = 'button';
      add('b', floor);
      add('span', link.dataset.title);
      if (style) add('small', style);
      add('time', (link.closest('.mu-set')?.querySelector('.mu-kicker') ?? link.closest('article')?.querySelector('time') ?? link.querySelector('time'))
        ?.textContent.match(/\d+:\d\d/g)?.pop() ?? '');
      button.addEventListener('click', () => { board.close(); play(link.pathname); });
      list.append(line);
      return { line, file: link.pathname, words: plain(`${link.dataset.title} ${style ?? ''} ${floor}`) };
    });
    const find = board.querySelector('input');
    find.addEventListener('input', () => {
      const words = plain(find.value).split(/\s+/).filter(Boolean);
      let found = 0;
      for (const row of rows) found += !(row.line.hidden = !words.every((w) => row.words.includes(w)));
      board.querySelector('p').hidden = found > 0;
    });
    board.querySelector('header button').addEventListener('click', () => board.close());
    board.addEventListener('click', (e) => { if (e.target === board) board.close(); });
    house.append(board);
  }

  return {
    open(file) {
      if (!board) build();
      for (const row of rows) row.line.firstChild.classList.toggle('is-playing', row.file === file);
      board.showModal();
    },
  };
}
