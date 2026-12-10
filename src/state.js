export const MIN_PLACES = 20;
export const MAX_TEAMS = 6;
// One color per team, all from the CLR palette (500 shade)
export const TEAM_COLORS = ['var(--sky-500)', 'var(--coral-500)', 'var(--grape-500)', 'var(--leaf-500)', 'var(--peach-500)', 'var(--bubblegum-500)'];

const KEY = 'g5u5-map-game';
export const state = { teamCount: 3, selected: new Set() };

export function load(allIds) {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) {
      state.teamCount = s.teamCount || 3;
      state.selected = new Set((s.selected || []).filter(id => allIds.includes(id)));
    }
  } catch {}
  if (state.selected.size < MIN_PLACES) state.selected = new Set(allIds); // default: everything on
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ teamCount: state.teamCount, selected: [...state.selected] })); } catch {}
}
