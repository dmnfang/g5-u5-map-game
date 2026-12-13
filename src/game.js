import { I, ico, SYMBOLS } from './icons.js';
import { PLACES } from './places.js';
import { play } from './sound.js';
import { state, TEAM_COLORS } from './state.js';
import { $, rand, shuffle, toggleFullscreen, modal } from './util.js';

const COLS = 4, ROWS = 2;
const BOARD_SIZE = COLS * ROWS;  // 8 places on the board at once
const BATCH = BOARD_SIZE / 2;    // when this many are claimed, all of them are replaced together
const REVEAL_MS = 1800;         // how long a claimed symbol stays on screen
const DIRS = 4;                 // 0 N, 1 E, 2 S, 3 W

export function startGame(root, { onExit }) {
  const pool = PLACES.filter(p => state.selected.has(p.id));
  const teams = TEAM_COLORS.slice(0, state.teamCount).map(color => ({ color, seq: [], pos: { t: 'star' }, dir: 0, angle: 0 }));
  let cur = 0, pos = { t: 'star' }, dir = 0, angle = 0, lock = false, recent = [], cards = [];
  let moved = false, turnStart = null; // a card only opens after the team has actually moved this turn

  root.innerHTML = `
  <div class="app-shell"><div class="game">
    <header class="app-header game-header">
      <div class="hg">
        <button class="icon-btn" id="gear" aria-label="Back to settings">${ico(I.gear)}</button>
        <button class="icon-btn" id="fs" aria-label="Full screen">${ico(I.fullscreen)}</button>
      </div>
      <div class="teams" id="teams"></div>
      <div class="hg r">
        <button class="icon-btn" id="help" aria-label="Phrases">${ico(I.question)}</button>
        <button class="icon-btn stop-btn" id="stop" aria-label="End game">${ico(I.stop)}</button>
      </div>
    </header>
    <div class="board" id="board">
      <div class="bar l">
        <button class="ctl ctl-block" id="blk">${ico(I.blocks)}for 1 block</button>
        <button class="ctl ctl-bit" id="bit">${ico(I.bit)}for a little bit</button>
      </div>
      <div class="bar r">
        <button class="ctl ctl-left" id="tl">${ico(I.left)}Turn Left</button>
        <button class="ctl ctl-right" id="tr">${ico(I.right)}Turn Right</button>
        <button class="ctl ctl-home" id="home" aria-label="Back to where this turn started">${ico(I.home)}</button>
      </div>
      <div class="node ci start" id="star"></div>
      <div class="token" id="tok"><span id="arr">${ico(I.arrow, 72)}</span></div>
    </div>
  </div></div>`;

  const board = $('#board'), tok = $('#tok'), arr = $('#arr');
  const slots = [], squares = [], circles = [];

  // Grid: 4 card columns separated by 3 road columns; a road row under each card row.
  for (let r = 0; r < ROWS; r++) {
    squares[r] = []; circles[r] = [];
    for (let c = 0; c < COLS; c++) {
      const card = document.createElement('button');
      card.style.gridArea = `${1 + 2 * r}/${1 + 2 * c}`;
      card.onclick = () => openCard(r * COLS + c);
      board.append(card); slots.push(card);
      const sq = document.createElement('div');
      sq.className = 'node sq'; sq.style.gridArea = `${2 + 2 * r}/${1 + 2 * c}`;
      board.append(sq); squares[r][c] = sq;
    }
    for (let g = 0; g < 3; g++) {
      const ci = document.createElement('div');
      ci.className = 'node ci'; ci.style.gridArea = `${2 + 2 * r}/${2 + 2 * g}`;
      board.append(ci); circles[r][g] = ci;
    }
  }

  // ---- cards ----------------------------------------------------------
  const fill = i => {
    const c = cards[i], e = slots[i];
    e.className = 'pcard';
    e.innerHTML = `<div class="pic"><img src="${c.place.url}" alt=""></div><div class="sym"></div>`;
  };
  const newBoard = () => {
    const syms = shuffle([0, 1, 2, 3, 0, 1, 2, 3]);           // two of each symbol to start
    cards = shuffle(pool).slice(0, BOARD_SIZE).map((place, i) => ({ place, sym: syms[i], done: false }));
    recent = [];
    slots.forEach((_, i) => fill(i));
  };
  // Once BATCH places are claimed, all of them are replaced at the same time by places that
  // aren't on the board (avoiding recent ones when possible). The new cards carry the 4 symbols, one each.
  const refillBatch = idx => {
    const keep = cards.filter(c => !c.done).map(c => c.place.id);
    recent = [...recent, ...idx.map(i => cards[i].place.id)].slice(-2 * BATCH);
    let options = pool.filter(p => !keep.includes(p.id));
    const fresh = options.filter(p => !recent.includes(p.id));
    if (fresh.length >= idx.length) options = fresh;
    const picks = shuffle(options), syms = shuffle([0, 1, 2, 3]);
    idx.forEach((i, n) => {
      cards[i] = { place: picks[n], sym: syms[n % 4], done: false };
      fill(i); slots[i].style.animationDelay = `${n * 80}ms`; slots[i].classList.add('flip');
    });
    play('all');
  };

  // ---- header ---------------------------------------------------------
  // Team boxes show four slots; a symbol fills in once that team has collected it (no counts until the end).
  let fresh = null;
  const drawTeams = () => {
    const roomy = teams.length <= 4;                    // 5-6 teams: smaller icons and tighter boxes so the header fits
    const size = roomy ? 24 : 16;
    $('#teams').style.gap = roomy ? '16px' : '8px';
    $('#teams').innerHTML = teams.map((t, i) => {
      const slots = SYMBOLS.map((s, k) => {
        const got = t.seq.includes(k), pop = fresh && fresh.t === i && fresh.k === k;
        return `<span class="slot ${got ? 'got' : ''} ${pop ? 'pop' : ''}" style="--c:${s.color}">${s.svg}</span>`;
      }).join('');
      return `<div class="team ${i === cur ? 'on' : ''}" data-i="${i}" style="--tc:${t.color};--si:${size}px;--sg:${roomy ? 8 : 4}px;--sp:${roomy ? 12 : 8}px"><span class="team-car">${ico(I.car, 40)}</span><span class="team-box">${slots}</span></div>`;
    }).join('');
    fresh = null;
  };

  // ---- token ----------------------------------------------------------
  const nodeEl = () => pos.t === 'star' ? $('#star') : pos.t === 'c' ? circles[pos.r][pos.g] : squares[pos.r][pos.c];
  const place = () => {
    const n = nodeEl();
    tok.style.left = `${n.offsetLeft + n.offsetWidth / 2 - 36}px`;
    tok.style.top = `${n.offsetTop + n.offsetHeight / 2 - 36}px`;
    tok.style.setProperty('--tc', teams[cur].color);
    arr.style.transform = `rotate(${angle}deg)`;
    slots.forEach((e, i) => e.classList.toggle('ready', !lock && moved && pos.t === 's' && pos.r * COLS + pos.c === i && !cards[i].done));
  };
  const bump = () => { tok.classList.remove('bump'); void tok.offsetWidth; tok.classList.add('bump'); play('wrong', 0.5); };
  // Each team keeps its position and facing between turns; a turn starts where that team stopped.
  const applyTurn = t => {
    pos = { ...t.pos }; dir = t.dir;
    arr.style.transition = 'none'; angle = t.angle; arr.style.transform = `rotate(${angle}deg)`; void arr.offsetWidth; arr.style.transition = '';
    place();
  };
  const startTurn = () => {
    const t = teams[cur];
    turnStart = { pos: { ...t.pos }, dir: t.dir, angle: t.angle };
    moved = false; applyTurn(turnStart);
  };
  const resetTurn = () => { moved = false; applyTurn(turnStart); };   // back to where this turn began

  // ---- movement -------------------------------------------------------
  // star -> (1 block up) -> circle row 2 / gutter 1 ; circles join roads; squares sit between circles.
  const move = little => {
    if (lock) return;
    let np = null;
    if (pos.t === 'star') {
      if (!little && dir === 0) np = { t: 'c', r: ROWS - 1, g: 1 };
    } else if (pos.t === 'c') {
      const { r, g } = pos;
      if (little) {
        if (dir === 1) np = { t: 's', r, c: g + 1 };
        if (dir === 3) np = { t: 's', r, c: g };
      } else {
        if (dir === 0 && r > 0) np = { t: 'c', r: r - 1, g };
        if (dir === 2) { if (r < ROWS - 1) np = { t: 'c', r: r + 1, g }; else if (g === 1) np = { t: 'star' }; }
        if (dir === 1 && g < 2) np = { t: 'c', r, g: g + 1 };
        if (dir === 3 && g > 0) np = { t: 'c', r, g: g - 1 };
      }
    } else { // on a square: either phrase continues along the horizontal road to the next circle
      const { r, c } = pos;
      if (dir === 1 && c < 3) np = { t: 'c', r, g: c };
      if (dir === 3 && c > 0) np = { t: 'c', r, g: c - 1 };
    }
    if (!np) return bump();
    pos = np; moved = true; play('tap'); place();
    if (pos.t === 's' && !cards[pos.r * COLS + pos.c].done) setTimeout(() => play('select'), 250);
  };
  const turn = s => { if (lock) return; dir = (dir + s + DIRS) % DIRS; angle += s * 90; play('tap'); place(); };

  const openCard = i => {
    const k = cards[i];
    if (lock || pos.t !== 's' || pos.r * COLS + pos.c !== i || k.done) return;
    lock = true; k.done = true;
    if (!teams[cur].seq.includes(k.sym)) fresh = { t: cur, k: k.sym };
    teams[cur].seq.push(k.sym);
    const e = slots[i];
    e.classList.remove('ready'); e.classList.add('claimed');
    $('.sym', e).innerHTML = `<span style="color:${SYMBOLS[k.sym].color}">${ico(SYMBOLS[k.sym].svg, 96)}</span>`;
    play('flip'); setTimeout(() => play('pop'), 200);
    drawTeams();
    setTimeout(() => {
      const claimed = cards.flatMap((c, j) => c.done ? [j] : []);
      if (claimed.length >= BATCH) refillBatch(claimed);
      Object.assign(teams[cur], { pos: { ...pos }, dir, angle });
      cur = (cur + 1) % teams.length; lock = false;
      startTurn(); drawTeams(); play('next');
    }, REVEAL_MS);
  };

  // ---- header buttons & dialogs ---------------------------------------
  const ask = (title, yes, fn) => {
    play('open');
    const m = modal(`<h2 class="end-title">${title}</h2><div class="end-buttons"><button class="end-btn end-btn-secondary" id="m-no">Keep playing</button><button class="end-btn end-btn-vanish" id="m-yes">${yes}</button></div>`, 'small');
    $('#m-no', m.el).onclick = () => { play('close'); m.close(); };
    $('#m-yes', m.el).onclick = () => { m.close(); fn(); };
  };
  $('#blk').onclick = () => move(false);
  $('#bit').onclick = () => move(true);
  $('#tl').onclick = () => turn(-1);
  $('#tr').onclick = () => turn(1);
  $('#home').onclick = () => { if (!lock) { play('tap'); resetTurn(); } };
  $('#fs').onclick = toggleFullscreen;
  $('#gear').onclick = () => {
    if (lock) return;
    teams.some(t => t.seq.length) ? ask('Back to settings? Scores will be lost.', 'Back', onExit) : onExit();
  };
  $('#stop').onclick = () => { if (!lock) ask('End the game?', 'End game', showResults); };
  // Tap a team's box to see how many of each symbol it has collected
  $('#teams').onclick = e => {
    const el = e.target.closest('.team');
    if (!el || lock) return;
    const t = teams[+el.dataset.i];
    play('open');
    const m = modal(`<span class="team-car" style="color:${t.color};justify-content:center">${ico(I.car, 64)}</span>
      <div class="tiles">${SYMBOLS.map((sym, k) => {
        const n = t.seq.filter(x => x === k).length;
        return `<div class="tile" style="opacity:${n ? 1 : 0.4}"><span style="color:${sym.color}">${ico(sym.svg, 48)}</span><b>${n}</b></div>`;
      }).join('')}</div>
      <button class="end-btn end-btn-secondary" id="m-x">Close</button>`);
    const close = () => { play('close'); m.close(); };
    $('#m-x', m.el).onclick = close;
    m.el.onclick = ev => { if (ev.target === m.el) close(); };
  };

  // Phrase help: covers the whole game board; the ? button toggles it
  $('#help').onclick = () => {
    const shown = $('.phrases', board);
    if (shown) { play('close'); shown.remove(); return; }
    play('open');
    const el = document.createElement('div');
    el.className = 'phrases';
    el.innerHTML = `<div class="phrase q">Where is the ______?</div>
      <div class="phrase-grid">
        <div class="phrase ctl-block">Go straight for ___ blocks.</div>
        <div class="phrase ctl-bit">Go straight for a little bit.</div>
        <div class="phrase ctl-left">Turn left.</div>
        <div class="phrase ctl-right">Turn right.</div>
        <div class="phrase see-left">You can see it on your left.</div>
        <div class="phrase see-right">You can see it on your right.</div>
      </div>
      <button class="end-btn end-btn-secondary" id="m-x">Close</button>`;
    board.append(el);
    $('#m-x', el).onclick = () => { play('close'); el.remove(); };
  };

  // ---- final score ----------------------------------------------------
  function showResults() {
    const v = shuffle([1, 2, 3, 4]);                       // points per symbol, secret until now
    const total = t => t.seq.reduce((a, k) => a + v[k], 0);
    const order = teams;                                  // same order as the header
    const top = Math.max(...teams.map(total));
    const seq = (t, show) => t.seq.map(k => show
      ? `<em style="color:${SYMBOLS[k].color}">${v[k]}</em>`
      : `<span style="color:${SYMBOLS[k].color}">${ico(SYMBOLS[k].svg, 56)}</span>`).join('<i class="pl">+</i>') || '–';
    play('open');
    const m = modal(`<h2 class="end-title">Final score!</h2>
      <div class="tiles">${SYMBOLS.map((s, k) => `<div class="tile"><span style="color:${s.color}">${ico(s.svg, 48)}</span><b id="v${k}">?</b></div>`).join('')}</div>
      ${order.map((t, i) => `<div class="score-row" id="r${i}"><span class="team-car" style="color:${t.color}">${ico(I.car, 56)}</span><span class="gl">${seq(t, false)}</span><span class="tot">?</span></div>`).join('')}
      <button class="end-btn end-btn-vanish" id="nx">Reveal points</button>`, 'wide');
    const nx = $('#nx', m.el);
    let step = 0;
    nx.onclick = () => {
      if (step === 0) {
        nx.disabled = true; play('all');
        const iv = setInterval(() => SYMBOLS.forEach((_, k) => $('#v' + k, m.el).textContent = 1 + rand(4)), 80);
        setTimeout(() => {
          clearInterval(iv);
          SYMBOLS.forEach((_, k) => $('#v' + k, m.el).textContent = v[k]);
          nx.disabled = false; nx.textContent = 'Reveal scores'; step = 1;
        }, 1600);
      } else if (step === 1) {            // reveal every team at once
        order.forEach((t, i) => {
          const row = $('#r' + i, m.el);
          $('.gl', row).innerHTML = seq(t, true);
          $('.tot', row).textContent = total(t);
          row.classList.add('show');
          if (total(t) === top) row.classList.add('win');
        });
        play('pop'); setTimeout(() => play('cheer'), 300);
        nx.textContent = 'Play again'; step = 2;
      } else { m.close(); onExit(); }
    };
  }

  newBoard(); drawTeams(); startTurn();
  addEventListener('resize', place);
  document.fonts && document.fonts.ready.then(place);
}
