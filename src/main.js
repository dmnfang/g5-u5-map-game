import './clr.css';
import './g5-u5.css';
import { PLACES } from './places.js';
import { I, ico } from './icons.js';
import { play } from './sound.js';
import { state, load, save, MIN_PLACES, MAX_TEAMS, TEAM_COLORS } from './state.js';
import { startGame } from './game.js';
import { $, toggleFullscreen } from './util.js';

const root = document.getElementById('root');
load(PLACES.map(p => p.id));

function showSettings() {
  root.innerHTML = `
  <div class="app-shell"><div class="home-screen">
    <header class="app-header">
      <span class="brand-name">Let’s go to the zoo</span>
      <div class="header-actions"><button class="icon-btn" id="fs" aria-label="Full screen">${ico(I.fullscreen)}</button></div>
    </header>
    <div class="panels-row">
      <section class="modes-panel">
        <h2 class="panel-title">Teams</h2>
        <p class="modes-hint">How many teams are playing?</p>
        <div class="toggle-group" id="tc"></div>
        <div class="team-cars" id="cars"></div>
        <button class="launch-btn launch-btn-vanish" id="go">${ico(I.play)}Start game</button>
      </section>
      <section class="decks-panel">
        <div class="decks-header">
          <h2 class="panel-title">Places</h2>
          <div class="decks-selection">
            <span class="decks-selection-count" id="cnt"></span>
            <button class="clear-btn" id="all">Select all</button>
            <button class="clear-btn" id="clr">Clear</button>
          </div>
        </div>
        <div class="deck-grid place-grid" id="pg"></div>
      </section>
    </div>
  </div></div>`;

  $('#fs').onclick = toggleFullscreen;

  $('#pg').innerHTML = PLACES.length
    ? PLACES.map(p => `
      <button class="deck-card place-card" data-id="${p.id}">
        <div class="place-img"><img src="${p.url}" alt=""></div>
        <div class="deck-card-header"><span class="deck-card-title">${p.label}</span><span class="deck-dot">${ico(I.check, 16)}</span></div>
      </button>`).join('')
    : `<div class="deck-grid-empty">Add .png or .webp images to the <strong>images</strong> folder, then restart the dev server.</div>`;

  const sync = () => {
    $('#tc').innerHTML = Array.from({ length: MAX_TEAMS - 1 }, (_, i) => i + 2)
      .map(n => `<button class="toggle-pill ${n === state.teamCount ? 'active' : ''}" data-n="${n}">${n}</button>`).join('');
    $('#cars').innerHTML = TEAM_COLORS.slice(0, state.teamCount).map(c => `<span style="color:${c}">${ico(I.car, 64)}</span>`).join('');
    document.querySelectorAll('.place-card').forEach(b => b.classList.toggle('selected', state.selected.has(b.dataset.id)));
    const n = state.selected.size;
    $('#cnt').innerHTML = PLACES.length < MIN_PLACES
      ? `Need at least <strong>${MIN_PLACES}</strong> images (found ${PLACES.length})`
      : `<strong>${n}</strong> selected · min ${MIN_PLACES}`;
    $('#go').disabled = n < MIN_PLACES;
  };

  $('#tc').onclick = e => { const n = +e.target.dataset.n; if (n) { state.teamCount = n; play('toggle'); save(); sync(); } };
  $('#pg').onclick = e => {
    const b = e.target.closest('.place-card'); if (!b) return;
    const id = b.dataset.id;
    state.selected.has(id) ? state.selected.delete(id) : state.selected.add(id);
    play('toggle'); save(); sync();
  };
  $('#all').onclick = () => { state.selected = new Set(PLACES.map(p => p.id)); play('tap'); save(); sync(); };
  $('#clr').onclick = () => { state.selected = new Set(); play('tap'); save(); sync(); };
  $('#go').onclick = () => { play('launch'); startGame(root, { onExit: showSettings }); };
  sync();
}

showSettings();
